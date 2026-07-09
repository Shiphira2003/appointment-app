import { Cron } from "croner";
import { db } from "../db";
import { Appointment, appointments, customers, domains, services } from "../db/schema";
import { and, gte, lte, eq, isNull } from "drizzle-orm";

type ReminderDetails = {
  customerEmail: string;
  customerName: string;
  businessName: string;
  serviceName: string;
  appointmentTime: Date;
};

/**
 * A mock email sending function. In a real application, this would use a service
 * like Nodemailer, SendGrid, or Resend to send actual emails.
 */
async function sendReminderEmail(appointmentDetails: ReminderDetails) {
  const { customerEmail, customerName, businessName, serviceName, appointmentTime } = appointmentDetails;
  console.log("======================================================");
  console.log(`📧 SENDING REMINDER EMAIL TO: ${customerEmail}`);
  console.log(`   Customer: ${customerName}`);
  console.log(`   Business: ${businessName}`);
  console.log(`   Service: ${serviceName}`);
  console.log(`   Time: ${appointmentTime.toLocaleString()}`);
  console.log("======================================================");
  // This is where your email sending logic would go.
  // For now, we just log to the console.
  return Promise.resolve();
}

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
          gte(appointments.scheduledAt, now),
          lte(appointments.scheduledAt, in24Hours),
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
        await db.transaction(async (tx) => {
          // 1. Send the email
          await sendReminderEmail({
            customerEmail: customer.email,
            customerName: customer.name || "Valued Customer",
            businessName: domain.name,
            serviceName: service.name,
            appointmentTime: appointment.scheduledAt,
          });

          // 2. Update the database to mark the reminder as sent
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