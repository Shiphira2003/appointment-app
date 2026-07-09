"use server";

import { client } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs";
import { headers } from "next/headers";

// Guard helper — ensures only admins can run admin actions
async function requireAdmin() {
  await headers();
  const user = await currentUser();
  if (!user) throw new Error("Unauthenticated");
  const meta = user.publicMetadata as { role?: string };
  if (meta?.role !== "admin") throw new Error("Forbidden: admin only");
  return user;
}

export const getAdminStats = async () => {
  await requireAdmin();
  const [totalUsers, totalDomains, totalCustomers, totalAppointments, todayAppointments] =
    await Promise.all([
      client.user.count(),
      client.domain.count(),
      client.customer.count(),
      client.appointment.count(),
      client.appointment.count({
        where: {
          scheduledAt: {
            gte: new Date(new Date().setHours(0, 0, 0, 0)),
            lte: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
    ]);

  return { totalUsers, totalDomains, totalCustomers, totalAppointments, todayAppointments };
};

export const getAllUsers = async (page = 1, limit = 20) => {
  await requireAdmin();
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    client.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullname: true,
        clerkId: true,
        type: true,
        createdAt: true,
        subscription: { select: { plan: true, credits: true } },
        _count: { select: { domains: true } },
      },
    }),
    client.user.count(),
  ]);

  return { users, total, page, pages: Math.ceil(total / limit) };
};

export const getAllAppointments = async (page = 1, limit = 30) => {
  await requireAdmin();
  const skip = (page - 1) * limit;

  const [appointments, total] = await Promise.all([
    client.appointment.findMany({
      skip,
      take: limit,
      orderBy: { scheduledAt: "desc" },
      select: {
        id: true,
        scheduledAt: true,
        status: true,
        durationMins: true,
        notes: true,
        Customer: { select: { email: true } },
        Domain: { select: { name: true } },
        Service: { select: { name: true } },
        StaffMember: { select: { name: true } },
      },
    }),
    client.appointment.count(),
  ]);

  return { appointments, total, page, pages: Math.ceil(total / limit) };
};

export const promoteToAdmin = async (clerkId: string) => {
  await requireAdmin();
  await client.user.update({
    where: { clerkId },
    data: { type: "ADMIN" },
  });
  return { status: 200, message: "User promoted to admin" };
};

export const demoteFromAdmin = async (clerkId: string) => {
  await requireAdmin();
  await client.user.update({
    where: { clerkId },
    data: { type: "owner" },
  });
  return { status: 200, message: "Admin demoted to regular user" };
};

export const getAllDomains = async () => {
  await requireAdmin();
  return client.domain.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      icon: true,
      User: { select: { fullname: true } },
      _count: { select: { customer: true, appointments: true } },
    },
  });
};
