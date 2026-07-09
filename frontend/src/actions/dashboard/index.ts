"use server";

import { client } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs";
import { headers } from "next/headers";

export const getUserClients = async () => {
  try {
    await headers();
    const user = await currentUser();
    if (user) {
      const clients = await client.customer.count({
        where: {
          Domain: {
            User: {
              clerkId: user.id,
            },
          },
        },
      });
      if (clients) {
        return clients;
      }
    }
  } catch (error) {
    console.log(error);
  }
};

export const getDashboardBookingWorkflowStats = async () => {
  try {
    await headers();
    const user = await currentUser();
    if (!user) return null;

    // Get domains
    const userDomains = await client.domain.findMany({
      where: {
        User: {
          clerkId: user.id,
        },
      },
      select: {
        id: true,
        name: true,
      },
    });

    // Get appointments count
    const appointmentsCount = await client.appointment.count({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
      },
    });

    // Get staff count
    const staffCount = await client.staffMember.count({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
        active: true,
      },
    });

    // Get services count
    const servicesCount = await client.service.count({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
        active: true,
      },
    });

    // Get sent reminders count
    const sentRemindersCount = await client.appointment.count({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
        reminderSentAt: { not: null },
      },
    });

    // Get pending reminders count
    const pendingRemindersCount = await client.appointment.count({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
        status: "SCHEDULED",
        reminderSentAt: null,
      },
    });

    return {
      domains: userDomains,
      totalBookings: appointmentsCount,
      staffCount,
      servicesCount,
      sentReminders: sentRemindersCount,
      pendingReminders: pendingRemindersCount,
    };
  } catch (error) {
    console.error("Error in getDashboardBookingWorkflowStats:", error);
    return null;
  }
};

export const getDashboardAnalyticsData = async () => {
  try {
    await headers();
    const user = await currentUser();
    if (!user) return null;

    // Fetch all appointments for user's domains
    const appts = await client.appointment.findMany({
      where: {
        Domain: {
          User: { clerkId: user.id },
        },
      },
      include: {
        Service: true,
        StaffMember: true,
      },
      orderBy: {
        scheduledAt: "asc",
      },
    });

    // 1. Calculate Daily Trend over past 7 days
    const trendData = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);

      const dayAppts = appts.filter((a) => {
        const date = new Date(a.scheduledAt);
        return date >= dayStart && date <= dayEnd;
      });

      const dayRevenue = dayAppts
        .filter((a) => a.status === "COMPLETED" || a.status === "SCHEDULED")
        .reduce((sum, a) => sum + (a.Service?.price || 0), 0);

      trendData.push({
        date: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        appointments: dayAppts.length,
        revenue: dayRevenue,
      });
    }

    // 2. Status Distribution
    const statusCounts = { COMPLETED: 0, SCHEDULED: 0, CANCELLED: 0, OTHER: 0 };
    appts.forEach((a) => {
      if (a.status === "COMPLETED") statusCounts.COMPLETED++;
      else if (["SCHEDULED", "CONFIRMED", "RESCHEDULED"].includes(a.status)) statusCounts.SCHEDULED++;
      else if (a.status === "CANCELLED") statusCounts.CANCELLED++;
      else statusCounts.OTHER++;
    });

    const statusData = [
      { name: "Completed", value: statusCounts.COMPLETED, color: "#10b981" },
      { name: "Scheduled", value: statusCounts.SCHEDULED, color: "#f97316" },
      { name: "Cancelled", value: statusCounts.CANCELLED, color: "#ef4444" },
    ];

    // 3. Staff Load
    const staffMap = new Map();
    appts.forEach((a) => {
      if (a.StaffMember) {
        const currentCount = staffMap.get(a.StaffMember.name) || 0;
        staffMap.set(a.StaffMember.name, currentCount + 1);
      }
    });

    const staffData = Array.from(staffMap.entries()).map(([name, value]) => ({
      name,
      appointments: value,
    }));

    return {
      trend: trendData,
      statusDistribution: statusData,
      staffLoad: staffData,
    };
  } catch (error) {
    console.error("Error in getDashboardAnalyticsData:", error);
    return null;
  }
};
