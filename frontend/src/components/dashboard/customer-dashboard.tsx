"use client";

import React, { useState } from "react";
import {
  Calendar,
  Clock,
  CalendarCheck2,
  CalendarX2,
  RefreshCw,
  Sparkles,
  ChevronRight,
  CheckCircle2,
  XCircle,
  ArrowRight,
  History,
  Zap,
} from "lucide-react";
import {
  useMyAppointments,
  useQuickBookSuggestions,
  useCancelAppointment,
  useRescheduleAppointment,
  CustomerAppointment,
  QuickBookSuggestion,
} from "@/hooks/dashboard/use-customer-dashboard";
import { CustomerEmptyState } from "./empty-states";

// ─── Status badge ─────────────────────────────────────────────────────────────

const statusStyles: Record<string, string> = {
  SCHEDULED: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
  CONFIRMED: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  RESCHEDULED: "bg-violet-100 text-violet-700 dark:bg-violet-900/30 dark:text-violet-400",
  COMPLETED: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  CANCELLED: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400",
  NO_SHOW: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

const StatusBadge = ({ status }: { status: string }) => (
  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${statusStyles[status] ?? statusStyles.SCHEDULED}`}>
    {status.replace("_", " ")}
  </span>
);

// ─── Appointment Card ─────────────────────────────────────────────────────────

type AppointmentCardProps = {
  appt: CustomerAppointment;
  isPast?: boolean;
};

const AppointmentCard = ({ appt, isPast = false }: AppointmentCardProps) => {
  const [showReschedule, setShowReschedule] = useState(false);
  const [newDate, setNewDate] = useState("");
  const cancel = useCancelAppointment();
  const reschedule = useRescheduleAppointment();

  const dt = new Date(appt.scheduledAt);
  const dateStr = dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
  const timeStr = dt.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  const canActOn = !isPast && ["SCHEDULED", "CONFIRMED", "RESCHEDULED"].includes(appt.status);

  const handleCancel = () => {
    if (!confirm("Cancel this appointment?")) return;
    cancel.mutate({ appointmentId: appt.id, reason: "Cancelled by customer" });
  };

  const handleReschedule = () => {
    if (!newDate) return;
    reschedule.mutate({ appointmentId: appt.id, scheduledAt: newDate });
    setShowReschedule(false);
    setNewDate("");
  };

  return (
    <div className="group rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/70 p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          {/* Date bubble */}
          <div className={`flex-shrink-0 w-12 h-12 rounded-xl flex flex-col items-center justify-center text-center ${isPast ? "bg-slate-100 dark:bg-slate-800" : "bg-orange-50 dark:bg-orange-950/30"}`}>
            <span className={`text-[10px] font-bold uppercase ${isPast ? "text-slate-400" : "text-orange-500"}`}>
              {dt.toLocaleDateString("en-US", { month: "short" })}
            </span>
            <span className={`text-lg font-black leading-none ${isPast ? "text-slate-500" : "text-orange-600 dark:text-orange-400"}`}>
              {dt.getDate()}
            </span>
          </div>

          <div className="flex flex-col gap-0.5 flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">
              {appt.serviceName ?? "Appointment"}
            </p>
            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-400">
              <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{timeStr}</span>
              {appt.staffName && <><span>·</span><span>{appt.staffName}</span></>}
              {appt.domainName && <><span>·</span><span className="font-medium text-slate-500">{appt.domainName}</span></>}
            </div>
            {appt.durationMins && (
              <span className="text-[10px] text-slate-400">{appt.durationMins} min session</span>
            )}
          </div>
        </div>

        <StatusBadge status={appt.status} />
      </div>

      {/* One-click actions */}
      {canActOn && (
        <div className="mt-3 pt-3 border-t border-slate-50 dark:border-slate-800/40 flex items-center gap-2">
          <button
            onClick={() => setShowReschedule((p) => !p)}
            disabled={reschedule.isPending}
            className="flex items-center gap-1.5 text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 px-3 py-1.5 rounded-lg hover:bg-violet-100 dark:hover:bg-violet-900/40 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${reschedule.isPending ? "animate-spin" : ""}`} />
            Reschedule
          </button>
          <button
            onClick={handleCancel}
            disabled={cancel.isPending}
            className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/30 px-3 py-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-900/40 transition-colors disabled:opacity-50"
          >
            <XCircle className="h-3.5 w-3.5" />
            {cancel.isPending ? "Cancelling…" : "Cancel"}
          </button>
        </div>
      )}

      {/* Reschedule date picker inline */}
      {showReschedule && (
        <div className="mt-3 flex items-center gap-2">
          <input
            type="datetime-local"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="flex-1 rounded-lg border border-violet-200 dark:border-violet-800/40 bg-white dark:bg-slate-900 text-sm px-3 py-2 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
          <button
            onClick={handleReschedule}
            disabled={!newDate || reschedule.isPending}
            className="text-xs font-bold text-white bg-violet-500 px-3 py-2 rounded-lg hover:bg-violet-600 transition-colors disabled:opacity-50"
          >
            Confirm
          </button>
          <button
            onClick={() => setShowReschedule(false)}
            className="text-xs text-slate-400 hover:text-slate-600 px-2"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
};

// ─── Quick Book Card ───────────────────────────────────────────────────────────

const QuickBookCard = ({
  serviceName,
  durationMins,
  price,
  domainName,
  count,
}: {
  serviceName: string;
  durationMins: number | null;
  price: number | null;
  domainName: string | null;
  count: number;
}) => (
  <button className="group flex flex-col gap-2 rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/70 p-4 shadow-sm text-left transition-all duration-200 hover:shadow-lg hover:-translate-y-1 hover:border-orange-200 dark:hover:border-orange-800/40">
    <div className="flex items-start justify-between w-full">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center flex-shrink-0">
        <Zap className="h-4 w-4 text-white" />
      </div>
      <span className="text-[10px] font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 px-2 py-1 rounded-full">
        {count}× booked
      </span>
    </div>
    <div>
      <p className="text-sm font-bold text-slate-800 dark:text-slate-200 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
        {serviceName}
      </p>
      {domainName && <p className="text-xs text-slate-400 mt-0.5">{domainName}</p>}
      <div className="flex items-center gap-3 mt-2 text-xs text-slate-500">
        {durationMins && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{durationMins}m</span>}
        {price != null && <span className="font-semibold text-emerald-600 dark:text-emerald-400">${price}</span>}
      </div>
    </div>
    <div className="flex items-center gap-1 text-xs font-semibold text-orange-500 group-hover:gap-2 transition-all">
      Book again <ArrowRight className="h-3.5 w-3.5" />
    </div>
  </button>
);

// ─── Main Customer Dashboard ──────────────────────────────────────────────────

type Props = {
  clerkId: string;
  fullName: string;
};

export const CustomerDashboard = ({ clerkId, fullName }: Props) => {
  const [activeSection, setActiveSection] = useState<"upcoming" | "past">("upcoming");

  const { data: apptData, isLoading: apptLoading } = useMyAppointments(clerkId);
  const { data: suggestionsData, isLoading: suggestionsLoading } = useQuickBookSuggestions(clerkId);

  const upcomingAppts = apptData?.upcoming ?? [];
  const pastAppts = apptData?.past ?? [];
  const suggestions = suggestionsData?.suggestions ?? [];

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 p-6 text-white shadow-lg shadow-violet-200 dark:shadow-violet-950/30">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <div className="absolute top-4 right-8 w-32 h-32 rounded-full border-[3px] border-white" />
          <div className="absolute bottom-4 right-4 w-20 h-20 rounded-full border-[3px] border-white" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest opacity-90">My Dashboard</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">
            Hey, {fullName.split(" ")[0]} 👋
          </h1>
          <p className="text-sm opacity-80 mt-1">
            {upcomingAppts.length > 0
              ? `You have ${upcomingAppts.length} upcoming appointment${upcomingAppts.length > 1 ? "s" : ""}.`
              : "No upcoming appointments. Book your next session below!"}
          </p>
        </div>
      </div>

      {/* Quick Book Section */}
      {(suggestions.length > 0 || suggestionsLoading) && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Zap className="h-4 w-4 text-orange-500" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">Quick Book</h2>
            <span className="text-xs text-slate-400">Based on your history</span>
          </div>
          {suggestionsLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-36 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {suggestions.map((s: QuickBookSuggestion) => (
                <QuickBookCard key={s.serviceId} {...s} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* My Appointments */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-violet-500" />
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-200">My Appointments</h2>
          </div>

          {/* Upcoming / Past toggle */}
          <div className="flex items-center bg-slate-100 dark:bg-slate-800/60 rounded-xl p-1 gap-0.5">
            <button
              onClick={() => setActiveSection("upcoming")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 ${
                activeSection === "upcoming"
                  ? "bg-white dark:bg-slate-900 text-violet-600 dark:text-violet-400 shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              <CalendarCheck2 className="h-3.5 w-3.5" />
              Upcoming
              {upcomingAppts.length > 0 && (
                <span className="bg-violet-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {upcomingAppts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveSection("past")}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all duration-200 ${
                activeSection === "past"
                  ? "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 shadow-sm"
                  : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              }`}
            >
              <History className="h-3.5 w-3.5" />
              Past
            </button>
          </div>
        </div>

        {apptLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-2xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
            ))}
          </div>
        ) : activeSection === "upcoming" ? (
          upcomingAppts.length > 0 ? (
            <div className="space-y-3">
              {upcomingAppts.map((appt: CustomerAppointment) => (
                <AppointmentCard key={appt.id} appt={appt} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
              <CustomerEmptyState />
            </div>
          )
        ) : pastAppts.length > 0 ? (
          <div className="space-y-3">
            {pastAppts.map((appt: CustomerAppointment) => (
              <AppointmentCard key={appt.id} appt={appt} isPast />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
            <History className="h-10 w-10 mx-auto mb-3 text-slate-300 dark:text-slate-600" />
            <p className="text-sm font-semibold text-slate-500">No past appointments yet</p>
          </div>
        )}
      </div>
    </div>
  );
};
