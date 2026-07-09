import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { JoinedAppointment } from "@/types";

export const useAppointments = (domainId: string | undefined) => {
  return useQuery<{ appointments: JoinedAppointment[]; total: number }>({
    queryKey: ["appointments", domainId],
    queryFn: () => apiFetch<{ appointments: JoinedAppointment[]; total: number }>(`/business/${domainId}/appointments`),
    enabled: !!domainId,
    staleTime: 30_000,
  });
};
