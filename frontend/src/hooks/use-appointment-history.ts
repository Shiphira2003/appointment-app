import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { AppointmentHistory } from "@/types";

export const useAppointmentHistory = (appointmentId: string | undefined) => {
  return useQuery<{ history: AppointmentHistory[] }>({
    queryKey: ["appointment-history", appointmentId],
    queryFn: () => apiFetch<{ history: AppointmentHistory[] }>(`/appointments/${appointmentId}/history`),
    enabled: !!appointmentId,
    staleTime: 60_000,
  });
};
