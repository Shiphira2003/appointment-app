/**
 * backend/src/lib/booking-engine.ts
 *
 * Core booking utilities for NexSched:
 *  - findOverlaps()     — interval overlap detection
 *  - generateSlots()    — dynamic slot generation from business hours
 *  - applyBuffer()      — adds a configurable buffer after each appointment
 *  - statusMachine()    — validates legal status transitions
 */

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export type TimeInterval = {
  start: Date;
  end: Date;
};

export type AvailableSlot = {
  start: string; // ISO string
  end: string;   // ISO string
  startLocal: string; // HH:MM in the business's timezone
};

export type AppointmentStatus =
  | "SCHEDULED"
  | "CONFIRMED"
  | "RESCHEDULED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

// ─────────────────────────────────────────────────────────────────────────────
// 1. findOverlaps — check if [newStart, newEnd] collides with any bookedSlot
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns true if the proposed interval overlaps with ANY of the booked intervals.
 *
 * Uses the standard overlap formula:
 *   A overlaps B  iff  A.start < B.end  AND  A.end > B.start
 *
 * @param newStart      Start of the proposed appointment
 * @param newEnd        End of the proposed appointment
 * @param bookedSlots   Existing confirmed/scheduled appointments to check against
 */
export function findOverlaps(
  newStart: Date,
  newEnd: Date,
  bookedSlots: TimeInterval[]
): boolean {
  return bookedSlots.some(
    (slot) => newStart < slot.end && newEnd > slot.start
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 2. applyBuffer — extend an appointment's end time by bufferMins
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Returns a new interval that extends `end` by `bufferMins` minutes.
 * Used so the overlap check accounts for turnaround time between bookings.
 */
export function applyBuffer(
  interval: TimeInterval,
  bufferMins: number
): TimeInterval {
  return {
    start: interval.start,
    end: new Date(interval.end.getTime() + bufferMins * 60_000),
  };
}

/**
 * Adds a booking buffer to a specific timestamp.
 * Defaults to 15 mins to enforce non back-to-back appointments.
 */
export function calculateBuffer(endTime: Date, bufferMins = 15): Date {
  return new Date(endTime.getTime() + bufferMins * 60_000);
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. generateSlots — produce all candidate slots for a given date
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Generates every possible start time within [openingTime, closingTime] for
 * a given date, spaced by `slotIntervalMins`.
 *
 * Only slots where the appointment can COMPLETE before closing time are kept.
 *
 * @param date              The requested booking date
 * @param openingTime       "HH:MM" e.g. "09:00"
 * @param closingTime       "HH:MM" e.g. "17:00"
 * @param serviceDurationMins How long the service takes in minutes
 * @param slotIntervalMins  Grid interval between candidate slots (e.g. 15 or 30)
 */
export function generateSlots(
  date: Date,
  openingTime: string,
  closingTime: string,
  serviceDurationMins: number,
  slotIntervalMins: number
): TimeInterval[] {
  const [openH, openM] = openingTime.split(":").map(Number);
  const [closeH, closeM] = closingTime.split(":").map(Number);

  const dayBase = new Date(date);
  dayBase.setHours(0, 0, 0, 0);

  const openMs  = (openH  * 60 + openM)  * 60_000;
  const closeMs = (closeH * 60 + closeM) * 60_000;

  const slots: TimeInterval[] = [];
  let cursor = openMs;

  while (cursor + serviceDurationMins * 60_000 <= closeMs) {
    const start = new Date(dayBase.getTime() + cursor);
    const end   = new Date(start.getTime() + serviceDurationMins * 60_000);
    slots.push({ start, end });
    cursor += slotIntervalMins * 60_000;
  }

  return slots;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. filterAvailableSlots — subtract booked intervals from candidates
// ─────────────────────────────────────────────────────────────────────────────

/**
 * From the full `candidateSlots` array, removes any slot that overlaps with
 * a booked interval (after applying the buffer). Returns only truly free slots.
 *
 * @param candidateSlots  Output of generateSlots()
 * @param bookedIntervals Existing appointments as TimeInterval[] (with buffer applied)
 * @param nowMs           Optional — removes slots in the past (defaults to Date.now())
 */
export function filterAvailableSlots(
  candidateSlots: TimeInterval[],
  bookedIntervals: TimeInterval[],
  nowMs = Date.now()
): TimeInterval[] {
  return candidateSlots.filter((slot) => {
    // Reject past slots
    if (slot.start.getTime() < nowMs) return false;
    // Reject if overlapping any booked slot
    return !findOverlaps(slot.start, slot.end, bookedIntervals);
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. statusMachine — validate legal appointment state transitions
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Defines the allowed status transitions for NexSched appointments.
 *
 * Allowed paths:
 *   SCHEDULED   → CONFIRMED | CANCELLED | NO_SHOW
 *   CONFIRMED   → RESCHEDULED | CANCELLED | COMPLETED | NO_SHOW
 *   RESCHEDULED → CONFIRMED | CANCELLED | NO_SHOW
 *   COMPLETED   → (terminal — no transitions)
 *   CANCELLED   → (terminal — no transitions)
 *   NO_SHOW     → (terminal — no transitions)
 */
const ALLOWED_TRANSITIONS: Record<AppointmentStatus, AppointmentStatus[]> = {
  SCHEDULED:   ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  CONFIRMED:   ["RESCHEDULED", "CANCELLED", "COMPLETED", "NO_SHOW"],
  RESCHEDULED: ["CONFIRMED", "CANCELLED", "NO_SHOW"],
  COMPLETED:   [],
  CANCELLED:   [],
  NO_SHOW:     [],
};

export type StatusTransitionResult =
  | { ok: true }
  | { ok: false; error: string };

/**
 * Validates whether transitioning from `currentStatus` to `nextStatus` is legal.
 * Returns `{ ok: true }` on success or `{ ok: false, error: string }` on failure.
 */
export function statusMachine(
  currentStatus: AppointmentStatus,
  nextStatus: AppointmentStatus
): StatusTransitionResult {
  const allowed = ALLOWED_TRANSITIONS[currentStatus];

  if (!allowed) {
    return { ok: false, error: `Unknown current status: "${currentStatus}"` };
  }

  if (allowed.length === 0) {
    return {
      ok: false,
      error: `Status "${currentStatus}" is terminal — no further transitions are allowed.`,
    };
  }

  if (!allowed.includes(nextStatus)) {
    return {
      ok: false,
      error: `Cannot transition from "${currentStatus}" to "${nextStatus}". Allowed: ${allowed.join(", ")}.`,
    };
  }

  return { ok: true };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. formatSlots — convert TimeInterval[] to API-friendly AvailableSlot[]
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Converts raw TimeInterval objects into the shape returned by the
 * GET /api/availability endpoint.
 */
export function formatSlots(
  slots: TimeInterval[],
  timezone = "UTC"
): AvailableSlot[] {
  return slots.map((slot) => ({
    start: slot.start.toISOString(),
    end: slot.end.toISOString(),
    startLocal: slot.start.toLocaleTimeString("en-US", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
  }));
}
