import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { StaffAvailability } from "@/types";

export const useStaffAvailability = (staffId: string | undefined) => {
  return useQuery<{ availability: StaffAvailability[] }>({
    queryKey: ["staff-availability", staffId],
    queryFn: () => apiFetch<{ availability: StaffAvailability[] }>(`/staff/${staffId}/availability`),
    enabled: !!staffId,
    staleTime: 60_000,
  });
};
