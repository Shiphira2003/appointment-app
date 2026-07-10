import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import type { businessSettings as TBusinessSettings, appointments as TAppointment, services as TService, customers as TCustomer, domains as TDomain } from "./db/schema";
import { google } from "googleapis";
import { Resend } from "resend";
import { BookingConfirmationEmail } from "./emails/booking-confirmation";
import { ClerkExpressWithAuth, clerkClient } from "@clerk/clerk-sdk-node";
import { db } from "./db";
import {
  appointments,
  users,
  domains,
  businessSettings,
  services,
  staffMembers,
  staffAvailability,
  customers,
  appointmentHistory,
} from "./db/schema";

type BusinessSettings = typeof TBusinessSettings.$inferSelect;
type Appointment = typeof TAppointment.$inferSelect;
type Service = typeof TService.$inferSelect;
type Customer = typeof TCustomer.$inferSelect;
type Domain = typeof TDomain.$inferSelect;
import { and, eq, gte, lte, count, sql, desc, ilike, inArray } from "drizzle-orm";

const resend = new Resend(process.env.RESEND_API_KEY);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.NEXT_PUBLIC_BACKEND_API_URL}/api/google-calendar/oauth2callback`
);

const googleScopes = [
  "https://www.googleapis.com/auth/calendar",
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
];


import {
  generateSlots,
  filterAvailableSlots,
  calculateBuffer,
  formatSlots,
  statusMachine,
  AppointmentStatus,
  TimeInterval,
} from "./lib/booking-engine";
import { startReminderScheduler } from "./jobs/reminder-job";

export const app = express();

const corsOrigin = process.env.CORS_ORIGIN;

app.use(
  cors({
    origin: corsOrigin ? corsOrigin : true,
  })
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "nexsched-backend" });
});

/**
 * Placeholder function to create a Google Calendar event.
 * In a real app, this would contain the logic to interact with the Google Calendar API.
 */
async function createGoogleCalendarEvent(
  settings: BusinessSettings,
  appointment: Appointment,
  service: Service,
  customer: Customer
) {
  console.log(`[Google Sync] Pretending to create calendar event for appointment ${appointment.id}`);
  // In a real implementation:
  // 1. Check if settings.googleRefreshToken exists.
  // 2. Refresh the access token if necessary.
  // 3. Create a calendar API client.
  // 4. Create and insert the event.
  return Promise.resolve();
}

/**
 * Sends a booking confirmation email using Resend.
 */
async function sendBookingConfirmationEmail(
  settings: BusinessSettings,
  appointment: Appointment,
  service: Service,
  customer: Customer,
  domain: Domain
) {
  try {
    await resend.emails.send({
      from: `Noreply <noreply@${process.env.RESEND_DOMAIN}>`,
      to: customer.email!,
      subject: `Your Appointment is Confirmed with ${domain.name}`,
      react: BookingConfirmationEmail({
        appointment, service, customer, domain
      })
    });
    console.log(`[Email] Booking confirmation sent to ${customer.email} for appointment ${appointment.id}`);
  } catch (error) {
    console.error(`[Email] Failed to send booking confirmation for appointment ${appointment.id}:`, error);
  }
});

async function findOverlapsInDb( // This function was previously inside the sendBookingConfirmationEmail function body.
  tx: any,
  domainId: string,
  staffId: string | null | undefined,
  start: Date,
  end: Date,
  bufferMins: number
): Promise<TimeInterval[]> {
  const activeStatuses: AppointmentStatus[] = ["SCHEDULED", "CONFIRMED", "RESCHEDULED"];
  const conditions = [
    eq(appointments.domainId, domainId),
    inArray(appointments.status, activeStatuses),
    sql`${appointments.scheduledAt} < ${end}`,
    sql`${appointments.scheduledAt} + (${appointments.durationMins} + ${bufferMins}) * interval '1 minute' > ${start}`,
  ];

  if (staffId) {
    conditions.push(eq(appointments.staffId, staffId));
  } else {
    conditions.push(sql`${appointments.staffId} IS NULL`);
  }

  const rows = await tx
    .select({
      scheduledAt: appointments.scheduledAt,
      durationMins: appointments.durationMins,
    })
    .from(appointments)
    .where(and(...conditions));

  return rows.map((row: { scheduledAt: Date; durationMins: number }) => {
    const slotStart = new Date(row.scheduledAt);
    return {
      start: slotStart,
      end: calculateBuffer(
        new Date(slotStart.getTime() + row.durationMins * 60_000),
        bufferMins
      ),
    };
  });
}

// Business Onboarding Wizard Endpoint
app.post("/api/business", async (req, res) => {
  const {
    clerkId,
    fullname,
    businessName,
    businessIcon,
    timezone,
    openingTime, // e.g. "09:00"
    closingTime, // e.g. "17:00"
    slotIntervalMins,
    services: initialServices,
    staff: initialStaff,
  } = req.body;

  if (!clerkId || !businessName) {
    return res.status(400).json({ error: "Missing clerkId or businessName" });
  }

  try {
    const result = await db.transaction(async (tx) => {
      // 1. Identify or create the owner user
      let [owner] = await tx
        .select()
        .from(users)
        .where(eq(users.clerkId, clerkId))
        .limit(1);

      if (!owner) {
        [owner] = await tx
          .insert(users)
          .values({
            clerkId,
            fullname: fullname || "Business Owner",
            type: "owner",
          })
          .returning();
      }

      // 2. Create the business domain
      const [domain] = await tx
        .insert(domains)
        .values({
          name: businessName,
          icon: businessIcon || "default-icon",
          userId: owner.id,
        })
        .returning();

      // 3. Create Business Settings
      const [settings] = await tx
        .insert(businessSettings)
        .values({
          domainId: domain.id,
          timezone: timezone || "Africa/Nairobi",
          slotIntervalMins: Number(slotIntervalMins || 30),
        })
        .returning();

      // 4. Create initial services
      const createdServices = [];
      if (initialServices && Array.isArray(initialServices)) {
        for (const s of initialServices) {
          const [newService] = await tx
            .insert(services)
            .values({
              domainId: domain.id,
              name: s.name,
              durationMins: Number(s.durationMins || 30),
              price: Number(s.price || 0),
            })
            .returning();
          createdServices.push(newService);
        }
      }

      // 5. Create initial staff members and map their availability hours (Mon-Fri)
      const createdStaff = [];
      if (initialStaff && Array.isArray(initialStaff)) {
        for (const st of initialStaff) {
          const [staff] = await tx
            .insert(staffMembers)
            .values({
              domainId: domain.id,
              name: st.name,
              email: st.email || null,
              phone: st.phone || null,
            })
            .returning();

          // Initialize Monday to Friday availability
          for (let day = 1; day <= 5; day++) {
            await tx.insert(staffAvailability).values({
              staffId: staff.id,
              dayOfWeek: day,
              startTime: openingTime || "09:00",
              endTime: closingTime || "17:00",
              available: true,
            });
          }

          createdStaff.push(staff);
        }
      }

      return {
        domainId: domain.id,
        businessName: domain.name,
        settings,
        servicesCount: createdServices.length,
        staffCount: createdStaff.length,
      };
    });

    res.status(201).json({
      message: "Business onboarding complete!",
      data: result,
    });
  } catch (error) {
    console.error("Onboarding error:", error);
    res.status(500).json({ error: "Failed to onboard business" });
  }
});

/**
 * GET /api/domains
 * Fetches a domain by its slug (name).
 * Query params: slug (string)
 */
app.get("/api/domains", async (req, res) => {
  const { slug } = req.query;

  if (!slug || typeof slug !== "string") {
    return res.status(400).json({ error: "slug query parameter is required" });
  }

  try {
    const [domain] = await db
      .select({
        id: domains.id,
        name: domains.name,
        icon: domains.icon,
      })
      .from(domains)
      .where(ilike(domains.name, `%${slug}%`))
      .limit(1);

    if (!domain) return res.status(404).json({ error: "Domain not found" });
    res.json({ domain });
  } catch (error) {
    console.error("Domain fetch by slug error:", error);
    res.status(500).json({ error: "Failed to fetch domain" });
  }
});

/**
 * POST /api/customers/register
 * Finds a customer by email for a domain, or creates them if they don't exist.
 * Body: { domainId: string, email: string, clerkId?: string }
 */
app.post("/api/customers/register", async (req, res) => {
  const { domainId, email, clerkId } = req.body;

  if (!domainId || !email) {
    return res.status(400).json({ error: "domainId and email are required" });
  }

  try {
    // Find or create logic (upsert)
    let [customer] = await db
      .select()
      .from(customers)
      .where(and(eq(customers.domainId, domainId), eq(customers.email, email)))
      .limit(1);

    if (customer) {
      return res.json({ customer, created: false });
    }

    [customer] = await db
      .insert(customers)
      .values({
        domainId,
        email,
        clerkId: clerkId || null,
      })
      .returning();

    res.status(201).json({ customer, created: true });
  } catch (error) {
    console.error("Customer registration error:", error);
    res.status(500).json({ error: "Failed to register customer" });
  }
});

// Dynamic Availability Calculation Endpoint
app.get("/api/availability", async (req, res) => {
  const { domainId, date, staffId, serviceId } = req.query;

  if (!domainId || !date || !serviceId) {
    return res
      .status(400)
      .json({ error: "Missing domainId, serviceId or date parameters" });
  }

  try {
    const targetDate = new Date(date as string);
    const dayOfWeek = targetDate.getDay();

    const [settings] = await db
      .select()
      .from(businessSettings)
      .where(eq(businessSettings.domainId, domainId as string))
      .limit(1);

    const [service] = await db
      .select({ durationMins: services.durationMins })
      .from(services)
      .where(
        and(
          eq(services.id, serviceId as string),
          eq(services.domainId, domainId as string),
          eq(services.active, true)
        )
      )
      .limit(1);

    if (!service) {
      return res.status(404).json({ error: "Service not found" });
    }

    const slotInterval = settings?.slotIntervalMins ?? 30;
    const bufferMins = settings?.bookingBufferMins ?? 0;

    const staffConditions = [
      eq(staffMembers.domainId, domainId as string),
      eq(staffMembers.active, true),
      eq(staffAvailability.dayOfWeek, dayOfWeek),
      eq(staffAvailability.available, true),
    ];
    if (staffId) {
      staffConditions.push(eq(staffMembers.id, staffId as string));
    }

    const availabilities = await db
      .select({
        staffId: staffMembers.id,
        startTime: staffAvailability.startTime,
        endTime: staffAvailability.endTime,
      })
      .from(staffMembers)
      .innerJoin(staffAvailability, eq(staffMembers.id, staffAvailability.staffId))
      .where(and(...staffConditions));

    if (availabilities.length === 0) {
      return res.json({ slots: [] });
    }

    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const slotsByStart = new Map<string, { start: string; end: string; startLocal: string }>();

    for (const avail of availabilities) {
      const candidateSlots = generateSlots(
        targetDate,
        avail.startTime,
        avail.endTime,
        service.durationMins,
        slotInterval
      );

      const bookedIntervals = await findOverlapsInDb(
        db,
        domainId as string,
        avail.staffId,
        startOfDay,
        endOfDay,
        bufferMins
      );

      const availableIntervals = filterAvailableSlots(candidateSlots, bookedIntervals);
      const formattedSlots = formatSlots(availableIntervals, settings?.timezone);
      for (const slot of formattedSlots) {
        slotsByStart.set(slot.start, slot);
      }
    }

    const slots = Array.from(slotsByStart.values()).sort(
      (a, b) => new Date(a.start).getTime() - new Date(b.start).getTime()
    );

    res.json({ slots });
  } catch (error) {
    console.error("Availability calculation error:", error);
    res.status(500).json({ error: "Failed to calculate availability slots" });
  }
});

// Use Clerk authentication middleware for all routes below this line.
app.use(ClerkExpressWithAuth());



// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/dashboard/owner/:clerkId
 * Aggregates quick-view stats for a Business Owner:
 *   - Total appointments today
 *   - Pending (SCHEDULED) requests
 *   - Upcoming cancellations (CANCELLED in the next 7 days)
 */
app.get("/api/dashboard/owner/:clerkId", async (req, res) => {
  const { clerkId } = req.params;
  try {
    // Resolve owner → domains
    const ownerDomains = await db
      .select({ id: domains.id })
      .from(domains)
      .innerJoin(users, eq(domains.userId, users.id))
      .where(eq(users.clerkId, clerkId));

    if (!ownerDomains.length) {
      return res.json({ today: 0, pending: 0, cancellations: 0, domains: [] });
    }

    const domainIds = ownerDomains.map((d) => d.id);

    const now = new Date();
    const todayStart = new Date(now); todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date(now); todayEnd.setHours(23, 59, 59, 999);
    const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Build counts for each domain and aggregate
    let todayTotal = 0, pendingTotal = 0, cancellationsTotal = 0;

    for (const domainId of domainIds) {
      const [todayRow] = await db
        .select({ val: count() })
        .from(appointments)
        .where(
          and(
            eq(appointments.domainId, domainId),
            gte(appointments.scheduledAt, todayStart),
            lte(appointments.scheduledAt, todayEnd)
          )
        );
      todayTotal += Number(todayRow?.val ?? 0);

      const [pendingRow] = await db
        .select({ val: count() })
        .from(appointments)
        .where(
          and(
            eq(appointments.domainId, domainId),
            eq(appointments.status, "SCHEDULED")
          )
        );
      pendingTotal += Number(pendingRow?.val ?? 0);

      const [cancelRow] = await db
        .select({ val: count() })
        .from(appointments)
        .where(
          and(
            eq(appointments.domainId, domainId),
            eq(appointments.status, "CANCELLED"),
            gte(appointments.cancelledAt, now),
            lte(appointments.cancelledAt, weekEnd)
          )
        );
      cancellationsTotal += Number(cancelRow?.val ?? 0);
    }

    res.json({
      today: todayTotal,
      pending: pendingTotal,
      cancellations: cancellationsTotal,
      domainIds,
    });
  } catch (error) {
    console.error("Owner dashboard error:", error);
    res.status(500).json({ error: "Failed to load owner dashboard stats" });
  }
});

/**
 * GET /api/dashboard/staff/:domainId
 * Returns all active staff members for a domain.
 */
app.get("/api/dashboard/staff/:domainId", async (req, res) => {
  const { domainId } = req.params;
  try {
    const staff = await db
      .select()
      .from(staffMembers)
      .where(and(eq(staffMembers.domainId, domainId), eq(staffMembers.active, true)));
    res.json({ staff });
  } catch (error) {
    console.error("Staff fetch error:", error);
    res.status(500).json({ error: "Failed to load staff" });
  }
});

/**
 * GET /api/dashboard/customer/:clerkId
 * Returns upcoming and past appointments for a Customer (Clerk user).
 */
app.get("/api/dashboard/customer/:clerkId", async (req, res) => {
  const { clerkId } = req.params;
  try {
    const now = new Date();

    // Find all customer records linked to this Clerk user
    const customerRecords = await db
      .select({ id: customers.id, domainId: customers.domainId })
      .from(customers)
      .where(eq(customers.clerkId, clerkId));

    if (!customerRecords.length) {
      return res.json({ upcoming: [], past: [] });
    }

    const customerIds = customerRecords.map((c) => c.id);

    const allAppts = await db
      .select({
        id: appointments.id,
        scheduledAt: appointments.scheduledAt,
        status: appointments.status,
        durationMins: appointments.durationMins,
        notes: appointments.notes,
        serviceId: appointments.serviceId,
        staffId: appointments.staffId,
        domainId: appointments.domainId,
        customerId: appointments.customerId,
        serviceName: services.name,
        staffName: staffMembers.name,
        domainName: domains.name,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .leftJoin(staffMembers, eq(appointments.staffId, staffMembers.id))
      .leftJoin(domains, eq(appointments.domainId, domains.id))
      .where(inArray(appointments.customerId, customerIds));

    const upcoming = allAppts.filter(
      (a) =>
        new Date(a.scheduledAt) >= now &&
        ["SCHEDULED", "CONFIRMED", "RESCHEDULED"].includes(a.status)
    );
    const past = allAppts.filter(
      (a) =>
        new Date(a.scheduledAt) < now ||
        ["COMPLETED", "CANCELLED", "NO_SHOW"].includes(a.status)
    );

    res.json({ upcoming, past });
  } catch (error) {
    console.error("Customer dashboard error:", error);
    res.status(500).json({ error: "Failed to load customer appointments" });
  }
});

/**
 * PATCH /api/appointments/:id/customer-cancel
 * Allows a customer to cancel their own appointment, respecting business rules.
 * Requires authentication.
 */
app.patch("/api/appointments/:id/customer-cancel", ClerkExpressWithAuth(), async (req, res) => {
  const { id } = req.params;
  const { cancellationReason } = req.body;
  const authUserId = (req as any).auth.userId; // Clerk ID of the person making the request

  if (!authUserId) {
    return res.status(401).json({ error: "Unauthenticated" });
  }

  try {
    const result = await db.transaction(async (tx) => {
      // 1. Get appointment and related customer/settings info
      const [appt] = await tx
        .select({
          id: appointments.id,
          status: appointments.status,
          scheduledAt: appointments.scheduledAt,
          domainId: appointments.domainId,
          customerClerkId: customers.clerkId,
          allowCancel: businessSettings.allowCustomerCancel,
          cancelWindowHrs: businessSettings.cancellationWindowHrs,
        })
        .from(appointments)
        .innerJoin(customers, eq(appointments.customerId, customers.id))
        .innerJoin(businessSettings, eq(appointments.domainId, businessSettings.domainId))
        .where(eq(appointments.id, id));

      if (!appt) {
        throw new Error("APPOINTMENT_NOT_FOUND");
      }

      // 2. Authorization: Ensure the requester owns the appointment
      if (appt.customerClerkId !== authUserId) {
        throw new Error("FORBIDDEN");
      }

      // 3. Business Logic: Check if cancellation is allowed
      if (!appt.allowCancel) {
        throw new Error("CANCELLATION_NOT_ALLOWED");
      }

      const now = new Date();
      const appointmentTime = new Date(appt.scheduledAt);
      const hoursUntilAppointment = (appointmentTime.getTime() - now.getTime()) / (1000 * 60 * 60);

      if (hoursUntilAppointment < (appt.cancelWindowHrs || 0)) {
        throw new Error("CANCELLATION_WINDOW_EXPIRED");
      }

      // 4. Update the appointment
      const [updated] = await tx
        .update(appointments)
        .set({
          status: "CANCELLED",
          cancelledAt: now,
          cancellationReason: cancellationReason || "Cancelled by customer",
        })
        .where(eq(appointments.id, id))
        .returning();

      return updated;
    });

    res.status(200).json({ message: "Appointment cancelled successfully", appointment: result });
  } catch (error: any) {
    if (error.message === "APPOINTMENT_NOT_FOUND") return res.status(404).json({ error: "Appointment not found." });
    if (error.message === "FORBIDDEN") return res.status(403).json({ error: "You are not authorized to cancel this appointment." });
    if (error.message === "CANCELLATION_NOT_ALLOWED") return res.status(403).json({ error: "This business does not allow cancellations." });
    if (error.message === "CANCELLATION_WINDOW_EXPIRED") return res.status(403).json({ error: "The cancellation window for this appointment has passed." });

    console.error("Customer cancellation error:", error);
    res.status(500).json({ error: "Failed to cancel appointment." });
  }
});

/**
 * PATCH /api/appointments/:id
 * One-click reschedule or cancel an appointment.
 * Body: { status: "CANCELLED" | "RESCHEDULED", scheduledAt?: string, cancellationReason?: string }
 */
app.patch("/api/appointments/:id", async (req, res) => {
  const { id } = req.params;
  const { status, scheduledAt, cancellationReason } = req.body;
  try {
    const [existing] = await db
      .select({ status: appointments.status })
      .from(appointments)
      .where(eq(appointments.id, id))
      .limit(1);

    if (!existing) {
      return res.status(404).json({ error: "Appointment not found" });
    }

    const transition = statusMachine(existing.status as any, status);
    if (!transition.ok) {
      return res.status(400).json({ error: transition.error });
    }

    const updateData: Record<string, unknown> = {
      status,
      updatedAt: new Date(),
    };
    if (status === "CANCELLED") {
      updateData.cancelledAt = new Date();
      if (cancellationReason) updateData.cancellationReason = cancellationReason;
    }
    if (status === "RESCHEDULED" && scheduledAt) {
      updateData.scheduledAt = new Date(scheduledAt);
    }

    const [updated] = await db
      .update(appointments)
      .set(updateData as any)
      .where(eq(appointments.id, id))
      .returning();

    if (!updated) return res.status(404).json({ error: "Appointment not found" });
    res.json({ appointment: updated });
  } catch (error) {
    console.error("Appointment update error:", error);
    res.status(500).json({ error: "Failed to update appointment" });
  }
});

/**
 * GET /api/dashboard/suggestions/:clerkId
 * Returns Quick Book suggestions: the top 3 services a customer has booked before.
 */
app.get("/api/dashboard/suggestions/:clerkId", async (req, res) => {
  const { clerkId } = req.params;
  try {
    // Find customer records for this Clerk user
    const customerRecords = await db
      .select({ id: customers.id })
      .from(customers)
      .where(eq(customers.clerkId, clerkId));

    if (!customerRecords.length) return res.json({ suggestions: [] });

    const customerIds = customerRecords.map((c) => c.id);

    // Get all past completed appointments with service info
    const pastAppts = await db
      .select({
        serviceId: appointments.serviceId,
        serviceName: services.name,
        durationMins: services.durationMins,
        price: services.price,
        domainId: appointments.domainId,
        domainName: domains.name,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .leftJoin(domains, eq(appointments.domainId, domains.id))
      .where(
        and(
          eq(appointments.status, "COMPLETED"),
          inArray(appointments.customerId, customerIds)
        )
      );

    // Count frequency of each service
    const serviceFreq = new Map<string, { serviceName: string; durationMins: number | null; price: number | null; domainName: string | null; count: number }>();
    for (const a of pastAppts) {
      if (!a.serviceId) continue;
      const entry = serviceFreq.get(a.serviceId);
      if (entry) {
        entry.count++;
      } else {
        serviceFreq.set(a.serviceId, {
          serviceName: a.serviceName ?? "Unknown Service",
          durationMins: a.durationMins,
          price: a.price,
          domainName: a.domainName,
          count: 1,
        });
      }
    }

    const suggestions = Array.from(serviceFreq.entries())
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 3)
      .map(([serviceId, data]) => ({ serviceId, ...data }));

    res.json({ suggestions });
  } catch (error) {
    console.error("Suggestions error:", error);
    res.status(500).json({ error: "Failed to load suggestions" });
  }
});

/**
 * Helper to find or create a customer within a transaction.
 * Used by the core booking endpoint.
 */
async function findOrCreateCustomer(
  tx: any,
  domainId: string,
  email: string,
  name?: string,
  clerkId?: string
): Promise<Customer> {
  let [customer] = await tx
    .select()
    .from(customers)
    .where(and(eq(customers.domainId, domainId), eq(customers.email, email)))
    .limit(1);

  if (customer) {
    return customer;
  }

  [customer] = await tx.insert(customers).values({ domainId, email, clerkId }).returning();
  return customer;
}

// ─────────────────────────────────────────────────────────────────────────────
// CORE BOOKING TRANSACTION
// ─────────────────────────────────────────────────────────────────────────────

/**
 * POST /api/appointments
 * The "core transaction" — creates a new appointment with overlap prevention.
 *
 * Body:
 *   domainId      string   — required
 *   serviceId     string   — required
 *   staffId       string   — optional (auto-assigned if omitted)
 *   customerId    string   — required (Customer table id)
 *   scheduledAt   string   — ISO datetime, required
 *   notes         string   — optional
 *
 * Returns 409 if the chosen slot is already taken.
 */
app.post("/api/appointments", async (req, res) => {
  const { domainId, serviceId, staffId, customerId, scheduledAt, notes, customerEmail } = req.body;

  if (!domainId || !serviceId || !customerId || !scheduledAt) {
    return res.status(400).json({
      error: "Missing required fields: domainId, serviceId, customerId, scheduledAt",
    });
  }

  try {
    const result = await db.transaction(async (tx) => {
      // If customerId is not provided (e.g., from chatbot), find or create the customer.
      let finalCustomerId = customerId;
      if (!finalCustomerId && customerEmail) {
        const customer = await findOrCreateCustomer(tx, domainId, customerEmail);
        finalCustomerId = customer.id;
      } else if (!finalCustomerId) {
        throw new Error("CUSTOMER_ID_OR_EMAIL_REQUIRED");
      }

      // 1. Load service to get duration
      const [service]: (Service | undefined)[] = await tx
        .select()
        .from(services)
        .where(eq(services.id, serviceId))
        .limit(1);

      if (!service) throw new Error("SERVICE_NOT_FOUND");

      const startAt = new Date(scheduledAt);
      const endAt = new Date(startAt.getTime() + service.durationMins * 60_000);

      // 2. Load booking buffer from business settings
      const [settings]: (BusinessSettings | undefined)[] = await tx
        .select()
        .from(businessSettings)
        .where(eq(businessSettings.domainId, domainId))
        .limit(1);

      const bufferMins = settings?.bookingBufferMins ?? 0;
      const requestedEndWithBuffer = calculateBuffer(endAt, bufferMins);

      // Lock active appointments for this booking resource during validation.
      // This keeps check+insert atomic under concurrent POST requests.
      if (staffId) {
        await tx.execute(sql`
          SELECT "id"
          FROM "Appointment"
          WHERE "domainId" = ${domainId}
            AND "staffId" = ${staffId}
            AND "status" IN ('SCHEDULED','CONFIRMED','RESCHEDULED')
          FOR UPDATE
        `);
      } else {
        await tx.execute(sql`
          SELECT "id"
          FROM "Appointment"
          WHERE "domainId" = ${domainId}
            AND "staffId" IS NULL
            AND "status" IN ('SCHEDULED','CONFIRMED','RESCHEDULED')
          FOR UPDATE
        `);
      }

      const overlaps = await findOverlapsInDb(
        tx,
        domainId,
        staffId ?? null,
        startAt,
        requestedEndWithBuffer,
        bufferMins
      );
      const conflict = overlaps.length > 0;

      if (conflict) {
        throw new Error("SLOT_TAKEN");
      }

      // 4. Insert the appointment
      const [newAppt] = await tx
        .insert(appointments)
        .values({
          domainId,
          serviceId,
          customerId: finalCustomerId,
          staffId: staffId ?? null,
          scheduledAt: startAt,
          durationMins: service.durationMins,
          status: "SCHEDULED",
          notes: notes ?? null,
          source: "web",
        })
        .returning();

      return newAppt;
    });

    // --- Google Calendar Sync (Post-Transaction) ---
    // This runs after the appointment is successfully saved to the database.
    // It's outside the transaction to avoid holding locks during an external API call.
    const [fullSettings] = await db.select().from(businessSettings).where(eq(businessSettings.domainId, domainId));
    const [fullService] = await db.select().from(services).where(eq(services.id, serviceId));

    const finalCustomerId = result.customerId;
    const [fullCustomer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, finalCustomerId));
    const [fullDomain] = await db.select().from(domains).where(eq(domains.id, domainId));

    if (fullSettings && fullService && fullCustomer && fullDomain) {
      // We don't await this, letting it run in the background.
      // A calendar sync failure should not make the user's booking request fail.
      createGoogleCalendarEvent(fullSettings, result, fullService, fullCustomer);
      sendBookingConfirmationEmail(fullSettings, result, fullService, fullCustomer, fullDomain);
    } else {
      console.error(`[Calendar Sync] Could not find full details for appointment ${result.id}. Skipping sync.`);
    }

    return res.status(201).json({
      message: "Appointment booked successfully",
      appointment: result,
    });
  } catch (error: any) {
    if (error.message === "SLOT_TAKEN") {
      return res.status(409).json({
        error: "This time slot is already booked. Please choose another time.",
      });
    }
    if (error.message === "SERVICE_NOT_FOUND") {
      return res.status(404).json({ error: "Service not found" });
    }
    if (error.message === "CUSTOMER_ID_OR_EMAIL_REQUIRED") {
      return res.status(400).json({ error: "A customer ID or email is required to book." });
    }
    console.error("Appointment creation error:", error);
    return res.status(500).json({ error: "Failed to create appointment" });
  }
});

/**
 * GET /api/appointments/:id
 * Fetch a single appointment with full service, staff, and customer details.
 */
app.get("/api/appointments/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [appt] = await db
      .select({
        id: appointments.id,
        scheduledAt: appointments.scheduledAt,
        durationMins: appointments.durationMins,
        status: appointments.status,
        notes: appointments.notes,
        cancellationReason: appointments.cancellationReason,
        createdAt: appointments.createdAt,
        serviceName: services.name,
        servicePrice: services.price,
        staffName: staffMembers.name,
        domainName: domains.name,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .leftJoin(staffMembers, eq(appointments.staffId, staffMembers.id))
      .leftJoin(domains, eq(appointments.domainId, domains.id))
      .where(eq(appointments.id, id))
      .limit(1);

    if (!appt) {
      return res.status(404).json({ error: "Appointment not found" });
    }
    res.json({ appointment: appt });
  } catch (error) {
    console.error("Appointment fetch error:", error);
    res.status(500).json({ error: "Failed to fetch appointment" });
  }
});

/**
 * GET /api/business/:domainId/appointments
 * Fetch all appointments for a domain, optionally filtered by date range.
 * Query params: from (ISO date), to (ISO date), status
 */
app.get("/api/business/:domainId/appointments", async (req, res) => {
  const { domainId } = req.params;
  const { from, to, status } = req.query;

  try {
    const conditions = [eq(appointments.domainId, domainId)];

    if (from) conditions.push(gte(appointments.scheduledAt, new Date(from as string)));
    if (to) conditions.push(lte(appointments.scheduledAt, new Date(to as string)));
    if (status) conditions.push(eq(appointments.status, status as any));

    const rows = await db
      .select({
        id: appointments.id,
        scheduledAt: appointments.scheduledAt,
        durationMins: appointments.durationMins,
        status: appointments.status,
        notes: appointments.notes,
        serviceName: services.name,
        servicePrice: services.price,
        staffName: staffMembers.name,
        staffId: appointments.staffId,
        customerId: appointments.customerId,
      })
      .from(appointments)
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .leftJoin(staffMembers, eq(appointments.staffId, staffMembers.id))
      .where(and(...conditions))
      .orderBy(appointments.scheduledAt);

    res.json({ appointments: rows, total: rows.length });
  } catch (error) {
    console.error("Business appointments error:", error);
    res.status(500).json({ error: "Failed to load appointments" });
  }
});

/**
 * GET /api/business/:domainId/services
 * Retrieve all active services for a domain.
 * Query params: includeInactive (boolean)
 */
app.get("/api/business/:domainId/services", async (req, res) => {
  const { domainId } = req.params;
  const { includeInactive } = req.query;

  const conditions = [eq(services.domainId, domainId)];
  if (includeInactive !== 'true') {
    conditions.push(eq(services.active, true));
  }

  try {
    const rows = await db.select().from(services).where(and(...conditions));
    res.json({ services: rows });
  } catch (error) {
    console.error("Fetch services error:", error);
    res.status(500).json({ error: "Failed to load services" });
  }
});

/**
 * POST /api/business/:domainId/services
 * Creates a new service for a domain.
 */
app.post("/api/business/:domainId/services", async (req, res) => {
  const { domainId } = req.params;
  const { name, durationMins, price, active } = req.body;

  if (!name || !durationMins || price === undefined) {
    return res.status(400).json({ error: "Missing required fields: name, durationMins, price" });
  }

  try {
    const [newService] = await db
      .insert(services)
      .values({
        domainId,
        name,
        durationMins: Number(durationMins),
        price: Number(price),
        active: active === undefined ? true : Boolean(active),
      })
      .returning();
    res.status(201).json({ service: newService });
  } catch (error) {
    console.error("Create service error:", error);
    res.status(500).json({ error: "Failed to create service" });
  }
});

/**
 * PATCH /api/services/:serviceId
 * Updates an existing service.
 */
app.patch("/api/services/:serviceId", async (req, res) => {
  const { serviceId } = req.params;
  const { name, durationMins, price, active } = req.body;

  try {
    const [updatedService] = await db
      .update(services)
      .set({ name, durationMins, price, active, updatedAt: new Date() })
      .where(eq(services.id, serviceId))
      .returning();

    if (!updatedService) return res.status(404).json({ error: "Service not found" });
    res.json({ service: updatedService });
  } catch (error) {
    console.error("Update service error:", error);
    res.status(500).json({ error: "Failed to update service" });
  }
});

/**
 * DELETE /api/services/:serviceId
 * Deletes a service.
 */
app.delete("/api/services/:serviceId", async (req, res) => {
  const { serviceId } = req.params;
  await db.delete(services).where(eq(services.id, serviceId));
  res.status(204).send();
});

/**
 * GET /api/business/:domainId/customers
 * Retrieve paginated and searchable customers for a domain.
 * Query params: page (number), limit (number), search (string)
 */
app.get("/api/business/:domainId/customers", async (req, res) => {
  const { domainId } = req.params;
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search as string | undefined;

  try {
    const whereConditions = [eq(customers.domainId, domainId)];
    if (search) {
      whereConditions.push(ilike(customers.email, `%${search}%`));
    }

    const customerList = await db
      .select()
      .from(customers)
      .leftJoin(domains, eq(customers.domainId, domains.id))
      .where(and(...whereConditions))
      // The 'customers' table does not have a 'createdAt' column.
      // You could order by another field like `id` if needed.
      .limit(limit)
      .offset(offset);

    const [totalResult] = await db.select({ value: count() }).from(customers).where(and(...whereConditions));
    const total = totalResult.value;

    res.json({ customers: customerList, total, page, limit });
  } catch (error) {
    console.error("Fetch customers error:", error);
    res.status(500).json({ error: "Failed to load customers" });
  }
});

/**
 * GET /api/staff/:staffId/availability
 * Retrieve weekly availability rules of a specific staff member.
 */
app.get("/api/staff/:staffId/availability", async (req, res) => {
  const { staffId } = req.params;
  try {
    const rows = await db
      .select()
      .from(staffAvailability)
      .where(eq(staffAvailability.staffId, staffId));
    res.json({ availability: rows });
  } catch (error) {
    console.error("Fetch staff availability error:", error);
    res.status(500).json({ error: "Failed to load staff availability" });
  }
});

/**
 * PATCH /api/staff/:staffId
 * Updates a staff member's properties (e.g., active status).
 */
app.patch("/api/staff/:staffId", async (req, res) => {
  const { staffId } = req.params;
  const { active } = req.body;

  if (typeof active !== "boolean") {
    return res.status(400).json({ error: "The 'active' field must be a boolean" });
  }

  try {
    const [updatedStaff] = await db
      .update(staffMembers)
      .set({ active })
      .where(eq(staffMembers.id, staffId))
      .returning();

    if (!updatedStaff) {
      return res.status(404).json({ error: "Staff member not found" });
    }
    res.json({ staff: updatedStaff });
  } catch (error) {
    console.error("Staff update error:", error);
    res.status(500).json({ error: "Failed to update staff member" });
  }
});

/**
 * GET /api/appointments/:id/history
 * Fetch the last 3 history audit trail entries for a specific appointment.
 */
app.get("/api/appointments/:id/history", async (req, res) => {
  const { id } = req.params;
  try {
    const rows = await db
      .select()
      .from(appointmentHistory)
      .where(eq(appointmentHistory.appointmentId, id))
      .orderBy(desc(appointmentHistory.createdAt))
      .limit(3);
    res.json({ history: rows });
  } catch (error) {
    console.error("Fetch appointment history error:", error);
    res.status(500).json({ error: "Failed to load appointment history" });
  }
});

/**
 * DELETE /api/google-calendar/disconnect/:domainId
 * Disconnects Google Calendar by revoking the token and clearing it from the database.
 * This route requires authentication.
 */
app.delete("/api/google-calendar/disconnect/:domainId", ClerkExpressWithAuth(), async (req, res) => {
  const { domainId } = req.params;

  try {
    const [settings] = await db
      .select({
        id: businessSettings.id,
        refreshToken: businessSettings.googleRefreshToken,
      })
      .from(businessSettings)
      .where(eq(businessSettings.domainId, domainId));

    if (settings?.refreshToken) {
      // Revoke the token with Google's servers
      await oauth2Client.revokeToken(settings.refreshToken);
      console.log(`[Google Sync] Token revoked for domain ${domainId}`);
    }

    // Clear the tokens from the database
    await db
      .update(businessSettings)
      .set({
        googleAccessToken: null,
        googleRefreshToken: null,
        googleTokenExpiry: null,
        googleCalendarId: null,
      })
      .where(eq(businessSettings.domainId, domainId));

    res.status(200).json({ message: "Google Calendar disconnected successfully." });
  } catch (error) {
    console.error("Google disconnect error:", error);
    // Even if revoke fails, we should still clear DB tokens.
    res.status(500).json({ error: "Failed to disconnect Google Calendar." });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

// Middleware to ensure the authenticated user is an admin
const requireAdmin = (req: Request, res: Response, next: NextFunction) => {
  const { publicMetadata } = (req as any).auth.sessionClaims || {};
  const role = publicMetadata?.role;

  if (role !== "admin") {
    return res.status(403).json({ error: "Forbidden: Administrator access required." });
  }

  next();
};

/**
 * GET /api/admin/stats
 * Returns system-wide aggregate statistics for the admin overview dashboard.
 */
app.get("/api/admin/stats", async (_req, res) => {
  try {
    const [userCount] = await db.select({ value: count() }).from(users);
    const [domainCount] = await db.select({ value: count() }).from(domains);
    const [apptCount] = await db.select({ value: count() }).from(appointments);

    const recentUsers = await db
      .select({
        id: users.id,
        fullname: users.fullname,
        clerkId: users.clerkId,
        createdAt: users.createdAt,
      })
      .from(users)
      .orderBy(desc(users.createdAt))
      .limit(5);

    res.json({
      stats: {
        users: userCount.value,
        domains: domainCount.value,
        appointments: apptCount.value,
      },
      recentUsers,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    res.status(500).json({ error: "Failed to load admin stats" });
  }
});

/**
 * GET /api/admin/users
 * Returns a paginated list of all users in the system.
 * Query params: page (number), limit (number)
 * Query params: page (number), limit (number), search (string)
 */
app.get("/api/admin/users", async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const search = req.query.search as string | undefined;

  try {
    const whereConditions = search
      ? [ilike(users.fullname, `%${search}%`)]
      : [];

    const userList = await db
      .select()
      .from(users)
      .where(and(...whereConditions))
      .orderBy(desc(users.createdAt))
      .limit(limit)
      .offset(offset);

    const [total] = await db.select({ value: count() }).from(users).where(and(...whereConditions));

    res.json({ users: userList, total: total.value, page, limit });
  } catch (error) {
    console.error("Admin users fetch error:", error);
    res.status(500).json({ error: "Failed to load users" });
  }
});

/**
 * PATCH /api/admin/users/:clerkId/promote
 * Promotes a user to ADMIN.
 */
app.patch("/api/admin/users/:clerkId/promote", requireAdmin, async (req, res) => {
  const { clerkId } = req.params;
  try {
    await db.update(users).set({ type: "ADMIN" }).where(eq(users.clerkId, clerkId));
    res.status(200).json({ success: true, message: "User promoted to ADMIN" });
  } catch (error) {
    console.error("Admin promotion error:", error);
    res.status(500).json({ error: "Failed to promote user" });
  }
});

/**
 * PATCH /api/admin/users/:clerkId/demote
 * Demotes an ADMIN back to an owner.
 */
app.patch("/api/admin/users/:clerkId/demote", requireAdmin, async (req, res) => {
  const { clerkId } = req.params;
  try {
    await db.update(users).set({ type: "owner" }).where(eq(users.clerkId, clerkId));
    res.status(200).json({ success: true, message: "User demoted to owner" });
  } catch (error) {
    console.error("Admin demotion error:", error);
    res.status(500).json({ error: "Failed to demote user" });
  }
});

/**
 * DELETE /api/admin/users/:clerkId
 * Deletes a user from Clerk and the local database.
 */
app.delete("/api/admin/users/:clerkId", requireAdmin, async (req, res) => {
  const { clerkId } = req.params;
  try {
    // Delete from Clerk first
    await clerkClient.users.deleteUser(clerkId);

    // Then delete from local DB (cascades should handle related data)
    await db.delete(users).where(eq(users.clerkId, clerkId));

    res.status(200).json({ success: true, message: "User deleted successfully" });
  } catch (error) {
    console.error("Admin user deletion error:", error);
    res.status(500).json({ error: "Failed to delete user" });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// CHATBOT API ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /api/bot/:domainId
 * Fetches the configuration for the chatbot for a specific domain.
 * This includes the domain name, welcome message, and help desk questions.
 */
app.get("/api/bot/:domainId", async (req, res) => {
  const { domainId } = req.params;
  try {
    const [domain] = await db
      .select({
        name: domains.name,
        welcomeMessage: sql<string>`${businessSettings.id}`, // Placeholder, schema needs update
        defaultServiceId: sql<string>`${businessSettings.id}`, // Placeholder, schema needs update
        icon: sql<string>`${businessSettings.id}`, // Placeholder, schema needs update
      })
      .from(domains)
      .leftJoin(businessSettings, eq(domains.id, businessSettings.domainId))
      .where(eq(domains.id, domainId))
      .limit(1);

    if (!domain) {
      return res.status(404).json({ error: "Domain not found" });
    }

    // In a real app, helpdesk questions would come from their own table.
    // For now, we'll return some example questions.
    const helpdesk = [
      { id: "q1", question: "What are your hours?", answer: "We are open Monday to Friday, 9 AM to 5 PM." },
      { id: "q2", question: "Where are you located?", answer: "We are located at 123 Main Street." },
    ];

    res.json({ ...domain, helpdesk });

  } catch (error) {
    console.error("Chatbot config fetch error:", error);
    res.status(500).json({ error: "Failed to load chatbot configuration" });
  }
});

app.get("/api/appointments", async (_req, res) => {
  try {
    const rows = await db.select().from(appointments).limit(20);
    res.json({ items: rows });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load appointments" });
  }
});

// Start the background job scheduler
startReminderScheduler();
