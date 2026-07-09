import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

// ─── Types ────────────────────────────────────────────────────────────────────

export type OwnerStats = {
  today: number;
  pending: number;
  cancellations: number;
  domainIds: string[];
};

export type StaffMember = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  active: boolean;
  domainId: string;
};

export type Appointment = {
  id: string;
  scheduledAt: string;
  status: string;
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

// ─── Owner hooks ──────────────────────────────────────────────────────────────

export const useOwnerStats = (clerkId: string) => {
  return useQuery<OwnerStats>({
    queryKey: ["owner-stats", clerkId],
    queryFn: async () => {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/owner/${clerkId}`);
      if (!res.ok) throw new Error("Failed to fetch owner stats");
      return res.json();
    },
    enabled: !!clerkId,
    staleTime: 30_000,
    refetchInterval: 60_000,
  });
};

export const useStaffMembers = (domainId: string | undefined) => {
  return useQuery<{ staff: StaffMember[] }>({
    queryKey: ["staff-members", domainId],
    queryFn: async () => {
      const res = await fetch(`${BACKEND_URL}/api/dashboard/staff/${domainId}`);
      if (!res.ok) throw new Error("Failed to fetch staff");
      return res.json();
    },
    enabled: !!domainId,
    staleTime: 60_000,
  });
};

export const useToggleStaffActive = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ staffId, active }: { staffId: string; active: boolean }) => {
      const res = await fetch(`${BACKEND_URL}/api/staff/${staffId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active }),
      });
      if (!res.ok) throw new Error("Failed to update staff");
      return res.json();
    },
    onSuccess: (_, { active }) => {
      qc.invalidateQueries({ queryKey: ["staff-members"] });
      toast.success(`Staff member has been ${active ? "activated" : "deactivated"}.`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update staff member.");
    },
  });
};
