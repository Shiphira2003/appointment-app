import { useQuery } from "@tanstack/react-query";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

// ─── Types ────────────────────────────────────────────────────────────────────

type AdminStats = {
    stats: {
        users: number;
        domains: number;
        appointments: number;
    };
    recentUsers: {
        id: string;
        fullname: string;
        email: string | null;
        createdAt: string;
    }[];
};

type AdminUser = {
    id: string;
    clerkId: string;
    fullname: string;
    email: string | null;
    type: "owner" | "ADMIN";
    createdAt: string;
};

type AdminAppointment = {
    id: string;
    scheduledAt: string;
    status: string;
    serviceName: string | null;
    staffName: string | null;
    domainName: string | null;
};

// ─── Admin hooks ──────────────────────────────────────────────────────────────

export const useAdminStats = () => {
    return useQuery<AdminStats>({
        queryKey: ["admin-stats"],
        queryFn: async () => {
            const res = await fetch(`${BACKEND_URL}/api/admin/stats`);
            if (!res.ok) throw new Error("Failed to fetch admin stats");
            return res.json();
        },
        staleTime: 60_000,
        refetchInterval: 120_000,
    });
};

export const useAdminUsers = (page: number, limit: number, search?: string) => {
    return useQuery<{ users: AdminUser[]; total: number }>({
        queryKey: ["admin-users", page, limit, search],
        queryFn: async () => {
            const params = new URLSearchParams({ page: String(page), limit: String(limit) });
            if (search) params.append("search", search);
            const res = await fetch(`${BACKEND_URL}/api/admin/users?${params.toString()}`);
            if (!res.ok) throw new Error("Failed to fetch users");
            return res.json();
        },
        staleTime: 30_000,
    });
};

export const useAdminAppointments = (page: number, limit: number) => {
    return useQuery<{ appointments: AdminAppointment[]; total: number }>({
        queryKey: ["admin-appointments", page, limit],
        queryFn: async () => {
            const res = await fetch(`${BACKEND_URL}/api/admin/appointments?page=${page}&limit=${limit}`);
            if (!res.ok) throw new Error("Failed to fetch appointments");
            return res.json();
        },
        staleTime: 30_000,
        refetchInterval: 60_000,
    });
};