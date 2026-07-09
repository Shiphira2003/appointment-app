"use client";

import React, { useState, useEffect } from "react";
import { getBackendHealth } from "@/lib/api";
import { 
  Globe, 
  Users, 
  Bell, 
  Copy, 
  Check, 
  CheckCircle2, 
  Sparkles, 
  Activity, 
  ArrowRight 
} from "lucide-react";
import { toast } from "sonner";

type DomainInfo = {
  id: string;
  name: string;
};

type Props = {
  stats: {
    domains: DomainInfo[];
    totalBookings: number;
    staffCount: number;
    servicesCount: number;
    sentReminders: number;
    pendingReminders: number;
  } | null;
};

export const BookingWorkflowTracker = ({ stats }: Props) => {
  const [copiedDomainId, setCopiedDomainId] = useState<string | null>(null);
  const [backendStatus, setBackendStatus] = useState<"active" | "offline" | "checking">("checking");
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }

    let mounted = true;
    getBackendHealth()
      .then((res) => {
        if (mounted) {
          setBackendStatus(res.status === "ok" ? "active" : "offline");
        }
      })
      .catch(() => {
        if (mounted) {
          setBackendStatus("offline");
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const handleCopy = (domainName: string, domainId: string) => {
    const slug = domainName.toLowerCase().replace(/\s+/g, "-");
    const url = `${origin}/book/${slug}`;
    navigator.clipboard.writeText(url);
    setCopiedDomainId(domainId);
    toast.success("Booking link copied to clipboard!");
    setTimeout(() => setCopiedDomainId(null), 2000);
  };

  const domains = stats?.domains || [];
  const totalBookings = stats?.totalBookings || 0;
  const staffCount = stats?.staffCount || 0;
  const servicesCount = stats?.servicesCount || 0;
  const sentReminders = stats?.sentReminders || 0;
  const pendingReminders = stats?.pendingReminders || 0;

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-100 dark:border-slate-800/80 bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl p-6 sm:p-8 shadow-[0_16px_45px_rgba(249,115,22,0.03)]">
      {/* Decorative gradient overlay */}
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-orange-400/5 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-amber-400/5 blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
            </span>
            <span className="text-xs font-semibold tracking-wider text-orange-500 uppercase">Automation Control</span>
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
            Booking & Scheduling Workflow
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Monitor and access each stage of your scheduling funnel in real-time.
          </p>
        </div>
        <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/60 px-4 py-2 rounded-2xl">
          <span className="text-xs text-slate-500">System Pipeline</span>
          <div className="flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-orange-500 animate-pulse" />
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Active</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 relative z-10">
        
        {/* Step 1: Customer Booking Portal */}
        <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-gradient-to-b from-orange-500/[0.02] to-transparent p-5 transition-all duration-300 hover:border-orange-500/20 hover:shadow-[0_8px_30px_rgba(249,115,22,0.04)]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold tracking-wider uppercase text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-full">
                Step 1
              </span>
              <Globe className="h-5 w-5 text-orange-500" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Customers Book Online</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              A simple booking experience reduces friction and prevents missed calls.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400">Total Bookings</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{totalBookings}</span>
              </div>
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Copy Booking Portal URL</span>
                {domains.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No business domains registered yet.</p>
                ) : (
                  <div className="max-h-24 overflow-y-auto pr-1 space-y-1.5">
                    {domains.map((d) => {
                      const slug = d.name.toLowerCase().replace(/\s+/g, "-");
                      const cleanUrl = `/book/${slug}`;
                      return (
                        <div key={d.id} className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/40 rounded-xl px-3 py-1.5 border border-slate-100 dark:border-slate-800/30 text-xs">
                          <span className="truncate font-medium text-slate-600 dark:text-slate-300 max-w-[120px]" title={d.name}>
                            {d.name}
                          </span>
                          <button
                            onClick={() => handleCopy(d.name, d.id)}
                            className="flex items-center gap-1 text-[10px] text-orange-500 hover:text-orange-600 font-bold transition-colors"
                          >
                            {copiedDomainId === d.id ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            {copiedDomainId === d.id ? "Copied" : "Copy"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/40 flex items-center justify-between text-[11px]">
            <span className="text-slate-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" /> Web portal active
            </span>
          </div>
        </div>

        {/* Step 2: Staff Availability Checked */}
        <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-gradient-to-b from-orange-500/[0.02] to-transparent p-5 transition-all duration-300 hover:border-orange-500/20 hover:shadow-[0_8px_30px_rgba(249,115,22,0.04)]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold tracking-wider uppercase text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-full">
                Step 2
              </span>
              <Users className="h-5 w-5 text-orange-500" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Availability Engine</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Only open time slots are shown, so scheduling conflicts stay low.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400">Configured Staff</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{staffCount} Members</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400">Configured Services</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{servicesCount} Services</span>
              </div>
              <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/30 rounded-xl p-2.5 text-xs">
                <Sparkles className="h-4.5 w-4.5 text-orange-400 shrink-0" />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
                  Matches client request times with staff Calendars automatically.
                </span>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/40 flex items-center justify-between text-[11px]">
            <span className="text-slate-400 flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
              Conflict check OK
            </span>
          </div>
        </div>

        {/* Step 3: Reminders Go Out Automatically */}
        <div className="group relative flex flex-col justify-between rounded-2xl border border-slate-100 dark:border-slate-800/60 bg-gradient-to-b from-orange-500/[0.02] to-transparent p-5 transition-all duration-300 hover:border-orange-500/20 hover:shadow-[0_8px_30px_rgba(249,115,22,0.04)]">
          <div>
            <div className="flex justify-between items-center mb-4">
              <span className="text-[10px] font-bold tracking-wider uppercase text-orange-500 bg-orange-500/10 px-2.5 py-1 rounded-full">
                Step 3
              </span>
              <Bell className="h-5 w-5 text-orange-500" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white">Automated Reminders</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Confirmations, reminders, and cancellations stay organized.
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400">Reminders Sent</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{sentReminders} Sent</span>
              </div>
              <div className="flex justify-between text-xs border-b border-slate-100 dark:border-slate-800/40 pb-2">
                <span className="text-slate-400">Pending Queue</span>
                <span className="font-bold text-amber-600 dark:text-amber-400">{pendingReminders} Queued</span>
              </div>
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/30 rounded-xl p-2.5 text-xs">
                <span className="text-slate-400">Scheduler Health</span>
                <div className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${backendStatus === "active" ? "bg-emerald-500 animate-pulse" : backendStatus === "offline" ? "bg-red-500" : "bg-amber-500"}`} />
                  <span className="font-bold capitalize text-[11px] text-slate-700 dark:text-slate-200">
                    {backendStatus === "active" ? "Active" : backendStatus === "offline" ? "Offline" : "Checking..."}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/40 flex items-center justify-between text-[11px]">
            <span className="text-slate-400">
              Interval: Every 60s
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
