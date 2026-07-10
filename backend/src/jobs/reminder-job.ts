import { Cron } from "croner";
import { db } from "../db";
import { appointments, customers, domains, services } from "../db/schema";
import { and, gte, lte, eq, isNull } from "drizzle-orm";
import { Resend } from "resend";
import { AppointmentReminderEmail } from "../emails/AppointmentReminderEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export const startReminderScheduler = () => {
  console.log("⏰ Reminder scheduler started. Will run every hour.");

  // This cron job runs at the beginning of every hour.
  Cron("0 * * * *", async () => {
    console.log(`\n[${new Date().toISOString()}] 🏃 Running reminder job...`);

    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcomingAppointments = await db
      .select() // Select all fields for email context
      .from(appointments)
      .where(
        and(
          gte(appointments.scheduledAt, now), // Appointment is in the future
          lte(appointments.scheduledAt, in24Hours), // And within the next 24 hours
          eq(appointments.status, "CONFIRMED"), // Only remind for confirmed appointments
          isNull(appointments.reminderSentAt) // Only send once
        )
      )
      .leftJoin(customers, eq(appointments.customerId, customers.id))
      .leftJoin(domains, eq(appointments.domainId, domains.id))
      .leftJoin(services, eq(appointments.serviceId, services.id));

    if (upcomingAppointments.length === 0) {
      console.log("   -> No upcoming appointments to remind.");
      return;
    }

    console.log(`   -> Found ${upcomingAppointments.length} appointment(s) needing a reminder.`);

    for (const { appointment, customer, domain, service } of upcomingAppointments) {
      if (!customer || !customer.email || !domain || !service) continue;

      try {
        const appointmentDate = new Date(appointment.scheduledAt);
        const formattedDate = appointmentDate.toLocaleDateString("en-US", {
          weekday: "long", year: "numeric", month: "long", day: "numeric",
        });
        const formattedTime = appointmentDate.toLocaleTimeString("en-US", {
          hour: "numeric", minute: "2-digit", hour12: true,
        });

        await db.transaction(async (tx) => {
          // 1. Send the reminder email via Resend
          await resend.emails.send({
            from: `Noreply <noreply@${process.env.RESEND_DOMAIN}>`, // Replace with your verified Resend domain
            to: [customer.email!],
            subject: `Reminder: Your appointment with ${domain.name} is tomorrow`,
            react: AppointmentReminderEmail({
              customerName: customer.email!, // Or a real name if you collect it
              appointmentDate: formattedDate,
              appointmentTime: formattedTime,
              serviceName: service.name,
              businessName: domain.name,
              businessIcon: domain.icon,
              dashboardUrl: `${process.env.CORS_ORIGIN}/dashboard`, // Link to customer dashboard
            }),
          });

          // 2. Update the appointment to mark the reminder as sent
          await tx
            .update(appointments)
            .set({ reminderSentAt: new Date() })
            .where(eq(appointments.id, appointment.id));
        });
      } catch (error) {
        console.error(`   -> ❌ Failed to process reminder for appointment ${appointment.id}:`, error);
      }
    }
  });
};