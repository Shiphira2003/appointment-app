export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "RESCHEDULED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export type ReminderChannel = "EMAIL" | "SMS" | "WHATSAPP";

export type ReminderStatus = "PENDING" | "SENT" | "FAILED";

export type AppointmentEvent =
  | "CREATED"
  | "CONFIRMED"
  | "STATUS_CHANGE"
  | "RESCHEDULED"
  | "CANCELLED"
  | "REMINDER_SENT";

export interface User {
  id: string;
  clerkId: string;
  fullname: string;
  type: "owner" | "customer" | "admin";
  createdAt: string;
  updatedAt: string;
}

export interface Domain {
  id: string;
  userId: string;
  name: string;
  icon: string;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessSettings {
  id: string;
  domainId: string;
  timezone: string;
  slotIntervalMins: number;
  bookingBufferMins: number;
  createdAt: string;
  updatedAt: string;
}

export interface Service {
  id: string;
  domainId: string;
  name: string;
  description: string | null;
  durationMins: number;
  price: number | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffMember {
  id: string;
  domainId: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StaffAvailability {
  id: string;
  staffId: string;
  dayOfWeek: number;
  startTime: string; // "HH:MM" format
  endTime: string;   // "HH:MM" format
  available: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  domainId: string;
  email: string | null;
  clerkId: string | null;
}

export interface Appointment {
  id: string;
  customerId: string;
  domainId: string;
  serviceId: string | null;
  staffId: string | null;
  scheduledAt: string; // ISO DateTime string
  durationMins: number;
  status: AppointmentStatus;
  source: string | null;
  notes: string | null;
  cancellationReason: string | null;
  cancelledAt: string | null;
  completedAt: string | null;
  reminderSentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface JoinedAppointment extends Appointment {
  serviceName: string | null;
  servicePrice: number | null;
  staffName: string | null;
  domainName?: string | null;
}

export interface AppointmentReminder {
  id: string;
  appointmentId: string;
  channel: ReminderChannel;
  status: ReminderStatus;
  scheduledFor: string;
  sentAt: string | null;
  message: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AppointmentHistory {
  id: string;
  appointmentId: string;
  event: AppointmentEvent;
  details: string | null;
  createdAt: string;
}

export interface CustomerHistory {
  id: string;
  customerId: string;
  domainId: string;
  appointmentId: string | null;
  event: string;
  details: string | null;
  createdAt: string;
}
