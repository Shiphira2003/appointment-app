import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

// ─── Types ────────────────────────────────────────────────────────────────────

export type CustomerAppointment = {
  id: string;
  scheduledAt: string;
  status: "SCHEDULED" | "CONFIRMED" | "RESCHEDULED" | "CANCELLED" | "COMPLETED" | "NO_SHOW";
  durationMins: number;
  notes: string | null;
  serviceId: string | null;
  staffId: string | null;
  domainId: string;
  customerId: string;
  serviceName: string | null;
  staffName: string | null;
  domainName: string | null;
};

export type QuickBookSuggestion = {
  serviceId: string;
  serviceName: string;
  durationMins: number | null;
  price: number | null;
  domainName: string | null;
  count: number;
};

// ─── Customer hooks ───────────────────────────────────────────────────────────

export const useMyAppointments = (clerkId: string) => {
  return useQuery<{ upcoming: CustomerAppointment[]; past: CustomerAppointment[] }>({
    queryKey: ["my-appointments", clerkId],
    queryFn: async () => {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/customer/${clerkId}`);
      if (!res.ok) throw new Error("Failed to fetch appointments");
      return res.json();
    },
    enabled: !!clerkId,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
};

export const useQuickBookSuggestions = (clerkId: string) => {
  return useQuery<{ suggestions: QuickBookSuggestion[] }>({
    queryKey: ["quick-book-suggestions", clerkId],
    queryFn: async () => {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/suggestions/${clerkId}`);
      if (!res.ok) throw new Error("Failed to fetch suggestions");
      return res.json();
    },
    enabled: !!clerkId,
    staleTime: 5 * 60_000, // suggestions don't change that often
  });
};

// ─── Shared action mutations ──────────────────────────────────────────────────

export const useCancelAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      appointmentId,
      reason,
    }: {
      appointmentId: string;
      reason?: string;
    }) => {
      const res = await fetch(`${BACKEND_URL}/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "CANCELLED",
          cancellationReason: reason ?? "Cancelled by customer",
        }),
      });
      if (!res.ok) throw new Error("Failed to cancel appointment");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment cancelled successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to cancel appointment.");
    },
  });
};

export const useRescheduleAppointment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      appointmentId,
      scheduledAt,
    }: {
      appointmentId: string;
      scheduledAt: string;
    }) => {
      const res = await fetch(`${BACKEND_URL}/api/appointments/${appointmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "RESCHEDULED", scheduledAt }),
      });
      if (!res.ok) throw new Error("Failed to reschedule appointment");
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-appointments"] });
      toast.success("Appointment rescheduled successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to reschedule appointment.");
    },
  });
};
