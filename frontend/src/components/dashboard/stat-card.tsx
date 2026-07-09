"use client";

import React from "react";
import { LucideIcon } from "lucide-react";

type StatCardProps = {
  title: string;
  value: number | string;
  icon: LucideIcon;
  theme?: "orange" | "violet" | "blue" | "emerald" | "rose";
  suffix?: string;
  loading?: boolean;
};

const themes = {
  orange: {
    ring: "ring-orange-500/20",
    bg: "bg-orange-50 dark:bg-orange-950/30",
    iconBg: "bg-orange-100 dark:bg-orange-900/40 text-orange-600 dark:text-orange-400",
    bar: "from-orange-500 to-amber-500",
    glow: "hover:shadow-orange-100 dark:hover:shadow-orange-950/30",
    text: "text-orange-600 dark:text-orange-400",
  },
  violet: {
    ring: "ring-violet-500/20",
    bg: "bg-violet-50 dark:bg-violet-950/30",
    iconBg: "bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-400",
    bar: "from-violet-500 to-fuchsia-500",
    glow: "hover:shadow-violet-100 dark:hover:shadow-violet-950/30",
    text: "text-violet-600 dark:text-violet-400",
  },
  blue: {
    ring: "ring-blue-500/20",
    bg: "bg-blue-50 dark:bg-blue-950/30",
    iconBg: "bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400",
    bar: "from-blue-500 to-cyan-500",
    glow: "hover:shadow-blue-100 dark:hover:shadow-blue-950/30",
    text: "text-blue-600 dark:text-blue-400",
  },
  emerald: {
    ring: "ring-emerald-500/20",
    bg: "bg-emerald-50 dark:bg-emerald-950/30",
    iconBg: "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400",
    bar: "from-emerald-500 to-teal-500",
    glow: "hover:shadow-emerald-100 dark:hover:shadow-emerald-950/30",
    text: "text-emerald-600 dark:text-emerald-400",
  },
  rose: {
    ring: "ring-rose-500/20",
    bg: "bg-rose-50 dark:bg-rose-950/30",
    iconBg: "bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400",
    bar: "from-rose-500 to-pink-500",
    glow: "hover:shadow-rose-100 dark:hover:shadow-rose-950/30",
    text: "text-rose-600 dark:text-rose-400",
  },
};

export const StatCard = ({
  title,
  value,
  icon: Icon,
  theme = "orange",
  suffix,
  loading = false,
}: StatCardProps) => {
  const t = themes[theme];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/70 p-5 ring-1 ${t.ring} shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${t.glow} backdrop-blur-sm`}
    >
      {/* Top accent bar */}
      <div className={`absolute top-0 inset-x-0 h-1 rounded-t-2xl bg-gradient-to-r ${t.bar}`} />

      <div className="flex items-start justify-between pt-1">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
            {title}
          </span>
          {loading ? (
            <div className="mt-2 h-9 w-20 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
          ) : (
            <p className="text-4xl font-black tracking-tight text-slate-900 dark:text-white mt-1 tabular-nums">
              {typeof value === "number" ? value.toLocaleString() : value}
              {suffix && <span className="text-lg font-semibold text-slate-400 ml-1">{suffix}</span>}
            </p>
          )}
        </div>
        <div
          className={`w-11 h-11 rounded-xl ${t.iconBg} flex items-center justify-center flex-shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/40 flex items-center justify-between text-[11px]">
        <span className="text-slate-400 dark:text-slate-500">Live data</span>
        <span className={`font-semibold ${t.text} flex items-center gap-1`}>
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          Syncing
        </span>
      </div>
    </div>
  );
};
