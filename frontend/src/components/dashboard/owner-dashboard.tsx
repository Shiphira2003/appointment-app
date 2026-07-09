"use client";

import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  Users,
  ClipboardList,
  CalendarClock,
  AlertCircle,
  CheckCircle2,
  Clock,
  UserCheck,
  GripVertical,
  ToggleLeft,
  ToggleRight,
  ChevronRight,
  Sparkles,
} from "lucide-react";
import { StatCard } from "./stat-card";
import { useOwnerStats, useStaffMembers, useToggleStaffActive, StaffMember } from "@/hooks/dashboard/use-owner-dashboard";
import { DashboardAnalytics } from "./dashboard-analytics";
import { OwnerEmptyState } from "./empty-states";
import { useAppointments } from "@/hooks/use-appointments";
import { AppointmentCard } from "./appointment-card";

// ─── Types ────────────────────────────────────────────────────────────────────

type Tab = "calendar" | "staff" | "customers";

type CalendarEvent = {
  id: string;
  title: string;
  time: string;
  staff: string;
  status: "SCHEDULED" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
};

// ─── Sortable Calendar Event Card ─────────────────────────────────────────────

const statusConfig = {
  SCHEDULED: { color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", dot: "bg-orange-500" },
  CONFIRMED: { color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", dot: "bg-blue-500" },
  COMPLETED: { color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400", dot: "bg-emerald-500" },
  CANCELLED: { color: "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400", dot: "bg-rose-500" },
};

const SortableEventCard = ({ event }: { event: CalendarEvent }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: event.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const sc = statusConfig[event.status] ?? statusConfig.SCHEDULED;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 rounded-xl border border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 p-3 shadow-sm transition-all duration-200 ${isDragging ? "opacity-40 scale-105 shadow-xl z-50" : "hover:shadow-md hover:-translate-y-0.5"}`}
    >
      <button
        {...attributes}
        {...listeners}
        className="text-slate-300 dark:text-slate-600 hover:text-slate-500 dark:hover:text-slate-400 cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="flex flex-col flex-1 min-w-0">
        <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{event.title}</p>
        <div className="flex items-center gap-2 mt-0.5">
          <Clock className="h-3 w-3 text-slate-400" />
          <span className="text-xs text-slate-500">{event.time}</span>
          <span className="text-xs text-slate-400">·</span>
          <span className="text-xs text-slate-500">{event.staff}</span>
        </div>
      </div>
      <span className={`text-[10px] font-bold px-2 py-1 rounded-full whitespace-nowrap flex items-center gap-1 ${sc.color}`}>
        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
        {event.status}
      </span>
    </div>
  );
};

// ─── Staff Toggle Row ──────────────────────────────────────────────────────────

const StaffRow = ({ member }: { member: StaffMember }) => {
  const toggle = useToggleStaffActive();
  const [active, setActive] = useState(member.active);

  const handleToggle = () => {
    const next = !active;
    setActive(next);
    toggle.mutate({ staffId: member.id, active: next });
  };

  return (
    <div className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 hover:shadow-sm transition-all duration-150">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
          {member.name[0]?.toUpperCase()}
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{member.name}</p>
          <p className="text-xs text-slate-400">{member.role ?? "Staff"} {member.email && `· ${member.email}`}</p>
        </div>
      </div>
      <button
        onClick={handleToggle}
        disabled={toggle.isPending}
        className="flex items-center gap-2 text-xs font-semibold transition-opacity hover:opacity-80 disabled:opacity-50"
      >
        {active ? (
          <>
            <ToggleRight className="h-6 w-6 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400">Active</span>
          </>
        ) : (
          <>
            <ToggleLeft className="h-6 w-6 text-slate-400" />
            <span className="text-slate-400">Inactive</span>
          </>
        )}
      </button>
    </div>
  );
};

// ─── Main Owner Dashboard ─────────────────────────────────────────────────────

type Props = {
  clerkId: string;
  analyticsData: {
    trend: { date: string; appointments: number; revenue: number }[];
    statusDistribution: { name: string; value: number; color: string }[];
    staffLoad: { name: string; appointments: number }[];
  } | null;
};

// Mock calendar events — in production these come from the appointments API
const mockEvents: CalendarEvent[] = [
  { id: "1", title: "Hair Cut — James K.", time: "9:00 AM", staff: "Sarah M.", status: "CONFIRMED" },
  { id: "2", title: "Deep Tissue Massage — Aisha R.", time: "10:30 AM", staff: "Tom B.", status: "SCHEDULED" },
  { id: "3", title: "Facial — Lena P.", time: "12:00 PM", staff: "Sarah M.", status: "SCHEDULED" },
  { id: "4", title: "Nail Care — David O.", time: "2:00 PM", staff: "Tom B.", status: "COMPLETED" },
  { id: "5", title: "Beard Trim — Marcus W.", time: "3:30 PM", staff: "Sarah M.", status: "CANCELLED" },
];

export const BusinessOwnerDashboard = ({ clerkId, analyticsData }: Props) => {
  const [activeTab, setActiveTab] = useState<Tab>("calendar");
  const [events, setEvents] = useState<CalendarEvent[]>(mockEvents);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const { data: stats, isLoading: statsLoading } = useOwnerStats(clerkId);
  const { data: staffData, isLoading: staffLoading } = useStaffMembers(stats?.domainIds?.[0]);
  const { data: appointmentsData, isLoading: appointmentsLoading } = useAppointments(stats?.domainIds?.[0]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = (e: DragStartEvent) => setActiveDragId(String(e.active.id));
  const handleDragEnd = (e: DragEndEvent) => {
    setActiveDragId(null);
    const { active, over } = e;
    if (over && active.id !== over.id) {
      setEvents((prev) => {
        const oldIdx = prev.findIndex((ev) => ev.id === active.id);
        const newIdx = prev.findIndex((ev) => ev.id === over.id);
        return arrayMove(prev, oldIdx, newIdx);
      });
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: "calendar", label: "Calendar", icon: Calendar },
    { id: "staff", label: "Staff", icon: Users },
    { id: "customers", label: "Customer History", icon: ClipboardList },
  ];

  const activeEvent = activeDragId ? events.find((e) => e.id === activeDragId) : null;

  return (
    <div className="space-y-6 pb-8">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 p-6 text-white shadow-lg shadow-orange-200 dark:shadow-orange-950/30">
        <div className="absolute right-0 top-0 w-64 h-full opacity-10">
          <div className="absolute top-4 right-8 w-32 h-32 rounded-full border-[3px] border-white" />
          <div className="absolute bottom-4 right-4 w-20 h-20 rounded-full border-[3px] border-white" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest opacity-90">Control Center</span>
          </div>
          <h1 className="text-2xl font-black tracking-tight">Welcome back to NexSched</h1>
          <p className="text-sm opacity-80 mt-1 max-w-md">
            Here is your business overview for today. Monitor appointments, staff, and customer activity in real-time.
          </p>
        </div>
      </div>

      {/* Quick-View Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Appointments Today"
          value={stats?.today ?? 0}
          icon={CalendarClock}
          theme="orange"
          loading={statsLoading}
        />
        <StatCard
          title="Pending Requests"
          value={stats?.pending ?? 0}
          icon={AlertCircle}
          theme="violet"
          loading={statsLoading}
        />
        <StatCard
          title="Cancellations (7d)"
          value={stats?.cancellations ?? 0}
          icon={CheckCircle2}
          theme="rose"
          loading={statsLoading}
        />
      </div>

      {/* Analytics Charts */}
      <DashboardAnalytics data={analyticsData} />

      {/* Tabbed View */}
      <div className="rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/70 shadow-sm overflow-hidden">
        {/* Tab bar */}
        <div className="flex border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-800/20">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-semibold transition-all duration-200 border-b-2 ${
                  isActive
                    ? "border-orange-500 text-orange-600 dark:text-orange-400 bg-white dark:bg-slate-900/60"
                    : "border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-white/50 dark:hover:bg-slate-800/30"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {/* Calendar Tab */}
          {activeTab === "calendar" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">
                    {new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Real-time scheduling and audit trail tracking</p>
                </div>
                <span className="text-xs font-semibold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/30 px-3 py-1.5 rounded-full">
                  {appointmentsData?.total ?? 0} appointments
                </span>
              </div>

              {appointmentsLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-32 rounded-xl bg-slate-100 dark:bg-slate-800/40 animate-pulse" />
                  ))}
                </div>
              ) : !appointmentsData?.appointments || appointmentsData.appointments.length === 0 ? (
                <OwnerEmptyState />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {appointmentsData.appointments.map((appointment) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Staff Management Tab */}
          {activeTab === "staff" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">Staff Members</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Toggle availability and manage your team</p>
                </div>
                <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 bg-violet-50 dark:bg-violet-950/30 px-3 py-1.5 rounded-full flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5" />
                  {staffData?.staff?.filter((s) => s.active).length ?? 0} active
                </span>
              </div>
              {staffLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse" />
                  ))}
                </div>
              ) : staffData?.staff?.length ? (
                <div className="space-y-2">
                  {staffData.staff.map((member: StaffMember) => (
                    <StaffRow key={member.id} member={member} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400">
                  <Users className="h-10 w-10 mx-auto mb-3 opacity-30" />
                  <p className="text-sm font-medium">No staff members yet</p>
                  <p className="text-xs mt-1">Add staff during business onboarding</p>
                </div>
              )}
            </div>
          )}

          {/* Customer History Tab */}
          {activeTab === "customers" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200">Customer History</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Recent customer interactions across your business</p>
                </div>
              </div>
              {/* Placeholder rows — wire up to real customer query in next iteration */}
              {[
                { name: "Aisha Rahman", service: "Deep Tissue Massage", date: "Today, 10:30 AM", visits: 7 },
                { name: "James Kimani", service: "Hair Cut", date: "Yesterday, 2:00 PM", visits: 12 },
                { name: "Lena Petrova", service: "Facial", date: "Jul 4, 12:00 PM", visits: 3 },
                { name: "Marcus Willis", service: "Beard Trim", date: "Jul 3, 3:30 PM", visits: 5 },
                { name: "Sarah Otieno", service: "Nail Care", date: "Jul 2, 11:00 AM", visits: 9 },
              ].map((c, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-4 rounded-xl border border-slate-100 dark:border-slate-800/50 bg-white dark:bg-slate-900/60 hover:shadow-sm transition-all duration-150 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-fuchsia-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                      {c.name[0]}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{c.name}</p>
                      <p className="text-xs text-slate-400">{c.service} · {c.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-500 bg-slate-50 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                      {c.visits} visits
                    </span>
                    <ChevronRight className="h-4 w-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
