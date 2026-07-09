import { db } from "../db";
import { appointments, customers, domains, services } from "../db/schema";
import { eq, and, isNull, lte, gte } from "drizzle-orm";
import nodemailer from "nodemailer";

// Config transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.NODE_MAILER_EMAIL,
    pass: process.env.NODE_MAILER_GMAIL_APP_PASSWORD,
  },
});

export const runReminderJob = async () => {
  console.log("⏰ Running automated appointment reminders job...");
  try {
    const now = new Date();
    // Look ahead 24 hours (1440 minutes) for upcoming appointments
    const targetTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const upcoming = await db
      .select({
        appointmentId: appointments.id,
        scheduledAt: appointments.scheduledAt,
        customerEmail: customers.email,
        domainName: domains.name,
        serviceName: services.name,
      })
      .from(appointments)
      .innerJoin(customers, eq(appointments.customerId, customers.id))
      .innerJoin(domains, eq(appointments.domainId, domains.id))
      .leftJoin(services, eq(appointments.serviceId, services.id))
      .where(
        and(
          eq(appointments.status, "SCHEDULED"),
          isNull(appointments.reminderSentAt),
          lte(appointments.scheduledAt, targetTime),
          gte(appointments.scheduledAt, now)
        )
      );

    if (upcoming.length === 0) {
      console.log("✓ No pending reminders to send.");
      return;
    }

    console.log(`✉ Found ${upcoming.length} upcoming appointments. Sending reminders...`);

    for (const appt of upcoming) {
      if (!appt.customerEmail) {
        console.log(`⚠️ Skipping appointment ${appt.appointmentId} (no email address).`);
        continue;
      }

      try {
        await transporter.sendMail({
          from: process.env.NODE_MAILER_EMAIL,
          to: appt.customerEmail,
          subject: `Appointment Reminder - ${appt.domainName}`,
          text: `Hi,\n\nThis is a reminder for your upcoming appointment for ${appt.serviceName || "services"} at ${new Date(appt.scheduledAt).toLocaleString()}.\n\nIf you need to reschedule or cancel, please visit your portal.\n\nBest regards,\nThe ${appt.domainName} Team`,
        });

        // Mark as sent
        await db
          .update(appointments)
          .set({ reminderSentAt: new Date() })
          .where(eq(appointments.id, appt.appointmentId));

        console.log(`✓ Sent reminder email to ${appt.customerEmail} for appointment ${appt.appointmentId}`);
      } catch (mailError) {
        console.error(`❌ Failed to send email to ${appt.customerEmail}:`, mailError);
      }
    }
  } catch (error) {
    console.error("❌ Error running reminder job:", error);
  }
};

// Start the scheduler loop
export const startReminderScheduler = () => {
  // Run once immediately on start
  runReminderJob();
  
  // Poll every 60 seconds
  setInterval(runReminderJob, 60000);
  console.log("🚀 Automated reminder scheduler started (polling every 60 seconds).");
};
