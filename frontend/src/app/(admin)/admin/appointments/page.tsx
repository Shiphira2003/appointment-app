import { getAllAppointments } from "@/actions/admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

const statusColors: Record<string, string> = {
  SCHEDULED: "bg-blue-100 text-blue-700",
  CONFIRMED: "bg-green-100 text-green-700",
  RESCHEDULED: "bg-yellow-100 text-yellow-700",
  CANCELLED: "bg-red-100 text-red-700",
  COMPLETED: "bg-slate-100 text-slate-700",
  NO_SHOW: "bg-rose-100 text-rose-700",
};

type PageProps = {
  searchParams: { page?: string };
};

export default async function AdminAppointmentsPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const data = await getAllAppointments(page, 30);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <CalendarDays className="text-orange-400" size={24} />
          All Appointments
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {data.total} total · Page {data.page} of {data.pages}
        </p>
      </div>

      <Card className="border-white/70 bg-white shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Date & Time</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.appointments.map((appt) => (
                  <TableRow key={appt.id} className="hover:bg-slate-50">
                    <TableCell className="whitespace-nowrap font-medium">
                      {new Date(appt.scheduledAt).toLocaleDateString()}{" "}
                      <span className="text-slate-400">
                        {new Date(appt.scheduledAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {appt.Customer?.email ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {appt.Domain?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {appt.Service?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {appt.StaffMember?.name ?? "—"}
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {appt.durationMins} min
                    </TableCell>
                    <TableCell>
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${statusColors[appt.status] ?? statusColors.SCHEDULED}`}
                      >
                        {appt.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {data.appointments.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center py-10 text-slate-400"
                    >
                      No appointments found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {data.pages > 1 && (
        <div className="flex gap-2 justify-center flex-wrap">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`?page=${p}`}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                p === data.page
                  ? "bg-orange-400 text-white"
                  : "bg-white text-slate-600 border hover:bg-slate-50"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
