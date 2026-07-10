import {
  boolean,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const appointmentStatusEnum = pgEnum("AppointmentStatus", [
  "SCHEDULED",
  "CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "COMPLETED",
  "NO_SHOW",
]);

export const reminderChannelEnum = pgEnum("ReminderChannel", [
  "EMAIL",
  "SMS",
  "WHATSAPP",
  "PUSH",
]);

export const reminderStatusEnum = pgEnum("ReminderStatus", [
  "PENDING",
  "SENT",
  "FAILED",
  "CANCELLED",
]);

export const appointmentEventEnum = pgEnum("AppointmentEvent", [
  "BOOKED",
  "CONFIRMED",
  "RESCHEDULED",
  "CANCELLED",
  "REMINDER_SENT",
  "COMPLETED",
  "NO_SHOW",
]);

// User types: "owner" (Business Owner) | "customer" (Customer, also a Clerk user)
export const users = pgTable("User", {
  id: uuid("id").defaultRandom().primaryKey(),
  fullname: text("fullname").notNull(),
  clerkId: text("clerkId").notNull().unique(),
  type: text("type").notNull(), // "owner" | "customer"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const domains = pgTable("Domain", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  icon: text("icon").notNull(),
  userId: uuid("userId").references(() => users.id, { onDelete: "cascade" }),
});

export const businessSettings = pgTable("BusinessSettings", {
  id: uuid("id").defaultRandom().primaryKey(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .unique(),
  timezone: text("timezone").default("UTC").notNull(),
  slotIntervalMins: integer("slotIntervalMins").default(30).notNull(),
  bookingBufferMins: integer("bookingBufferMins").default(0).notNull(),
  cancellationWindowHrs: integer("cancellationWindowHrs").default(24).notNull(),
  reminderLeadMinutes: integer("reminderLeadMinutes").default(1440).notNull(),
  allowCustomerCancel: boolean("allowCustomerCancel").default(true).notNull(),
  allowCustomerReschedule: boolean("allowCustomerReschedule")
    .default(true)
    .notNull(),
  // Google Calendar Integration
  googleAccessToken: text("google_access_token"),
  googleRefreshToken: text("google_refresh_token"),
  googleTokenExpiry: timestamp("google_token_expiry"),
  googleCalendarId: text("google_calendar_id"),

  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const services = pgTable("Service", {
  id: uuid("id").defaultRandom().primaryKey(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  description: text("description"),
  durationMins: integer("durationMins").notNull(),
  price: integer("price"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const staffMembers = pgTable("StaffMember", {
  id: uuid("id").defaultRandom().primaryKey(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  role: text("role"),
  active: boolean("active").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const staffAvailability = pgTable("StaffAvailability", {
  id: uuid("id").defaultRandom().primaryKey(),
  staffId: uuid("staffId")
    .references(() => staffMembers.id, { onDelete: "cascade" })
    .notNull(),
  dayOfWeek: integer("dayOfWeek").notNull(),
  startTime: text("startTime").notNull(),
  endTime: text("endTime").notNull(),
  available: boolean("available").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const customers = pgTable("Customer", {
  id: uuid("id").defaultRandom().primaryKey(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .notNull(),
  email: text("email"),
  // clerkId links to the Clerk user account (customers are full Clerk users)
  clerkId: text("clerkId"),
});

export const appointments = pgTable("Appointment", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customerId")
    .references(() => customers.id, { onDelete: "cascade" })
    .notNull(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .notNull(),
  serviceId: uuid("serviceId").references(() => services.id, {
    onDelete: "set null",
  }),
  staffId: uuid("staffId").references(() => staffMembers.id, {
    onDelete: "set null",
  }),
  scheduledAt: timestamp("scheduledAt").notNull(),
  durationMins: integer("durationMins").notNull(),
  status: appointmentStatusEnum("status").default("SCHEDULED").notNull(),
  source: text("source"),
  notes: text("notes"),
  cancellationReason: text("cancellationReason"),
  cancelledAt: timestamp("cancelledAt"),
  completedAt: timestamp("completedAt"),
  reminderSentAt: timestamp("reminderSentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const appointmentReminders = pgTable("AppointmentReminder", {
  id: uuid("id").defaultRandom().primaryKey(),
  appointmentId: uuid("appointmentId")
    .references(() => appointments.id, { onDelete: "cascade" })
    .notNull(),
  channel: reminderChannelEnum("channel").default("EMAIL").notNull(),
  status: reminderStatusEnum("status").default("PENDING").notNull(),
  scheduledFor: timestamp("scheduledFor").notNull(),
  sentAt: timestamp("sentAt"),
  message: text("message"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export const appointmentHistory = pgTable("AppointmentHistory", {
  id: uuid("id").defaultRandom().primaryKey(),
  appointmentId: uuid("appointmentId")
    .references(() => appointments.id, { onDelete: "cascade" })
    .notNull(),
  event: appointmentEventEnum("event").notNull(),
  details: text("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export const customerHistory = pgTable("CustomerHistory", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customerId")
    .references(() => customers.id, { onDelete: "cascade" })
    .notNull(),
  domainId: uuid("domainId")
    .references(() => domains.id, { onDelete: "cascade" })
    .notNull(),
  appointmentId: uuid("appointmentId").references(() => appointments.id, {
    onDelete: "set null",
  }),
  event: text("event").notNull(),
  details: text("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
