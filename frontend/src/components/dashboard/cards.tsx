import React from "react";

type Props = {
  title: string;
  value: number;
  icon: JSX.Element;
  sales?: boolean;
  theme?: "orange" | "purple" | "blue" | "emerald";
};

const themeClasses = {
  orange: {
    bg: "from-orange-500/5 to-amber-500/5",
    iconBg: "bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400",
    glow: "group-hover:shadow-[0_20px_50px_rgba(249,115,22,0.15)]",
    bar: "bg-gradient-to-r from-orange-500 to-amber-500",
  },
  purple: {
    bg: "from-violet-500/5 to-fuchsia-500/5",
    iconBg: "bg-violet-100 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400",
    glow: "group-hover:shadow-[0_20px_50px_rgba(139,92,246,0.15)]",
    bar: "bg-gradient-to-r from-violet-500 to-fuchsia-500",
  },
  blue: {
    bg: "from-blue-500/5 to-cyan-500/5",
    iconBg: "bg-blue-100 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400",
    glow: "group-hover:shadow-[0_20px_50px_rgba(59,130,246,0.15)]",
    bar: "bg-gradient-to-r from-blue-500 to-cyan-500",
  },
  emerald: {
    bg: "from-emerald-500/5 to-teal-500/5",
    iconBg: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400",
    glow: "group-hover:shadow-[0_20px_50px_rgba(16,185,129,0.15)]",
    bar: "bg-gradient-to-r from-emerald-500 to-teal-500",
  },
};

const DashboardCard = ({ icon, title, value, sales, theme = "orange" }: Props) => {
  const selectedTheme = themeClasses[theme] || themeClasses.orange;

  return (
    <div className={`group relative rounded-3xl p-6 border border-slate-100 dark:border-slate-800/80 bg-gradient-to-br ${selectedTheme.bg} bg-white dark:bg-slate-900/60 backdrop-blur-md shadow-[0_8px_30px_rgba(15,23,42,0.02)] transition-all duration-500 hover:-translate-y-1.5 hover:scale-[1.01] ${selectedTheme.glow}`}>
      {/* Decorative top gradient bar */}
      <div className={`absolute top-0 inset-x-0 h-1.5 rounded-t-3xl ${selectedTheme.bar}`} />

      <div className="flex justify-between items-start w-full pt-1">
        <div className="flex flex-col gap-1">
          <span className="text-slate-400 dark:text-slate-500 font-medium text-xs tracking-wider uppercase">{title}</span>
          <p className="font-extrabold text-3xl text-slate-900 dark:text-white tracking-tight mt-1">
            {sales && "$"}
            {value.toLocaleString()}
          </p>
        </div>
        <div className={`w-12 h-12 rounded-2xl ${selectedTheme.iconBg} flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6`}>
          {icon}
        </div>
      </div>
      
      {/* Mini sparkline or interactive hover text */}
      <div className="mt-4 pt-3 border-t border-slate-50 dark:border-slate-800/30 flex items-center justify-between text-[11px] text-slate-400">
        <span>Updated just now</span>
        <span className="text-emerald-500 font-medium group-hover:underline cursor-pointer">View metrics</span>
      </div>
    </div>
  );
};

export default DashboardCard;
