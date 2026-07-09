"use client";

import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from "recharts";
import { BarChart3, TrendingUp, PieChart as PieIcon, Users } from "lucide-react";

type TrendItem = {
  date: string;
  appointments: number;
  revenue: number;
};

type StatusItem = {
  name: string;
  value: number;
  color: string;
};

type StaffLoadItem = {
  name: string;
  appointments: number;
};

type Props = {
  data: {
    trend: TrendItem[];
    statusDistribution: StatusItem[];
    staffLoad: StaffLoadItem[];
  } | null;
};

export const DashboardAnalytics = ({ data }: Props) => {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!data) return null;

  if (!mounted) {
    return (
      <div className="rounded-3xl border border-slate-100 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-12 shadow-[0_8px_30px_rgba(15,23,42,0.02)] flex items-center justify-center min-h-[350px]">
        <div className="flex flex-col items-center gap-2 text-slate-400">
          <BarChart3 className="h-8 w-8 animate-pulse text-orange-400" />
          <span className="text-sm font-medium">Loading interactive charts...</span>
        </div>
      </div>
    );
  }

  const { trend, statusDistribution, staffLoad } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <BarChart3 className="h-5 w-5 text-orange-500" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Business Analytics</h2>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Chart 1: Revenue & Appointment Trends */}
        <div className="xl:col-span-2 rounded-3xl border border-slate-100 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 shadow-[0_8px_30px_rgba(15,23,42,0.02)]">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
                <TrendingUp className="h-4.5 w-4.5 text-orange-500" /> Daily Revenue & Booking Trend
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Overview of bookings and pipeline value over the last 7 days.</p>
            </div>
            <div className="flex gap-4 text-xs font-semibold">
              <span className="flex items-center gap-1.5 text-orange-500">
                <span className="h-2 w-2 rounded-full bg-orange-500" /> Revenue
              </span>
              <span className="flex items-center gap-1.5 text-violet-500">
                <span className="h-2 w-2 rounded-full bg-violet-500" /> Bookings
              </span>
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorAppts" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.08)" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <Tooltip
                  contentStyle={{
                    background: "rgba(255, 255, 255, 0.95)",
                    border: "none",
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                    color: "#0f172a",
                    fontSize: "12px",
                  }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                <Area type="monotone" dataKey="appointments" stroke="#8b5cf6" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAppts)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Booking Status Distribution */}
        <div className="rounded-3xl border border-slate-100 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 shadow-[0_8px_30px_rgba(15,23,42,0.02)] flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
              <PieIcon className="h-4.5 w-4.5 text-orange-500" /> Booking Status
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Distribution of scheduled appointments.</p>
          </div>

          <div className="h-[200px] w-full flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    background: "rgba(255, 255, 255, 0.95)",
                    border: "none",
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                    color: "#0f172a",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none mt-1">
              <span className="text-xs text-slate-400 font-medium">Status</span>
              <span className="text-xl font-black text-slate-800 dark:text-white">Ratio</span>
            </div>
          </div>

          <div className="flex justify-center gap-4 text-xs font-semibold pb-1">
            {statusDistribution.map((item, idx) => (
              <span key={idx} className="flex items-center gap-1.5" style={{ color: item.color }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: item.color }} /> {item.name} ({item.value})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Staff Workload Distribution */}
      {staffLoad.length > 0 && (
        <div className="rounded-3xl border border-slate-100 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 shadow-[0_8px_30px_rgba(15,23,42,0.02)]">
          <div>
            <h3 className="font-bold text-slate-900 dark:text-white flex items-center gap-2 text-sm sm:text-base">
              <Users className="h-4.5 w-4.5 text-orange-500" /> Staff Workload Distribution
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Total appointments assigned per staff member.</p>
          </div>

          <div className="h-[220px] w-full mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={staffLoad} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(226, 232, 240, 0.08)" />
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                <Tooltip
                  cursor={{ fill: "rgba(249, 115, 22, 0.03)" }}
                  contentStyle={{
                    background: "rgba(255, 255, 255, 0.95)",
                    border: "none",
                    borderRadius: "16px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
                    color: "#0f172a",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="appointments" radius={[8, 8, 0, 0]}>
                  {staffLoad.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index % 2 === 0 ? "#f97316" : "#8b5cf6"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
