import { getAdminStats, getAllUsers, getAllDomains } from "@/actions/admin";
import {
  Users,
  Globe,
  CalendarDays,
  UserCheck,
  TrendingUp,
  Activity,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const planColors: Record<string, string> = {
  STANDARD: "bg-slate-100 text-slate-700",
  PRO: "bg-blue-100 text-blue-700",
  ULTIMATE: "bg-orange-100 text-orange-700",
};

export default async function AdminOverviewPage() {
  const [stats, usersData] = await Promise.all([
    getAdminStats(),
    getAllUsers(1, 8),
  ]);

  const statCards = [
    {
      label: "Total Users",
      value: stats.totalUsers,
      icon: Users,
      color: "text-blue-500",
      bg: "bg-blue-50",
    },
    {
      label: "Total Domains",
      value: stats.totalDomains,
      icon: Globe,
      color: "text-purple-500",
      bg: "bg-purple-50",
    },
    {
      label: "Total Customers",
      value: stats.totalCustomers,
      icon: UserCheck,
      color: "text-green-500",
      bg: "bg-green-50",
    },
    {
      label: "All-time Appointments",
      value: stats.totalAppointments,
      icon: CalendarDays,
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
    {
      label: "Today's Appointments",
      value: stats.todayAppointments,
      icon: Activity,
      color: "text-rose-500",
      bg: "bg-rose-50",
    },
    {
      label: "Avg Domains/User",
      value:
        stats.totalUsers > 0
          ? (stats.totalDomains / stats.totalUsers).toFixed(1)
          : 0,
      icon: TrendingUp,
      color: "text-teal-500",
      bg: "bg-teal-50",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Admin Overview
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          System-wide stats and recent activity across all users.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card
              key={stat.label}
              className="border-white/70 bg-white shadow-sm hover:shadow-md transition-shadow"
            >
              <CardContent className="flex items-center gap-4 p-5">
                <div className={`${stat.bg} p-3 rounded-xl`}>
                  <Icon className={`${stat.color} h-6 w-6`} />
                </div>
                <div>
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <p className="text-2xl font-bold text-slate-900">
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent users table */}
      <Card className="border-white/70 bg-white shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-slate-900 text-lg">Recent Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Domains</TableHead>
                  <TableHead>Joined</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {usersData.users.map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50">
                    <TableCell className="font-medium">
                      {user.fullname}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          user.type === "ADMIN"
                            ? "border-orange-300 text-orange-600"
                            : "border-slate-300 text-slate-600"
                        }
                      >
                        {user.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${planColors[user.subscription?.plan ?? "STANDARD"] ?? planColors.STANDARD}`}
                      >
                        {user.subscription?.plan ?? "STANDARD"}
                      </span>
                    </TableCell>
                    <TableCell>{user._count.domains}</TableCell>
                    <TableCell className="text-slate-500 text-sm">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
