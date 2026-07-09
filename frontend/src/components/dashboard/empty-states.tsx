"use client";

import React from "react";
import { Calendar, ArrowRight, Share2, Sparkles } from "lucide-react";
import Link from "next/link";

// ─── Owner Empty State ─────────────────────────────────────────────────────────

export const OwnerEmptyState = ({ bookingLink }: { bookingLink?: string }) => (
  <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/60 bg-gradient-to-b from-slate-50/50 to-white dark:from-slate-900/30 dark:to-slate-900/10">
    {/* Illustration */}
    <div className="relative mb-6">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-200 dark:shadow-orange-950/30">
        <Calendar className="h-10 w-10 text-white" />
      </div>
      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md">
        <Sparkles className="h-4 w-4 text-white" />
      </div>
    </div>

    <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">
      You are all set up!
    </h2>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-8 leading-relaxed">
      No appointments yet — share your booking link with clients and watch your
      calendar fill up automatically.
    </p>

    {/* CTA row */}
    <div className="flex flex-col sm:flex-row items-center gap-3">
      {bookingLink && (
        <button
          onClick={() => {
            navigator.clipboard.writeText(bookingLink);
          }}
          className="group flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-orange-200 dark:shadow-orange-950/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
        >
          <Share2 className="h-4 w-4" />
          Copy booking link
        </button>
      )}
      <Link
        href="/settings"
        className="flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-orange-600 dark:hover:text-orange-400 transition-colors"
      >
        Configure your schedule
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>

    {/* Checklist */}
    <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full max-w-lg">
      {[
        { step: "1", label: "Add your services", href: "/settings" },
        { step: "2", label: "Set your availability", href: "/settings" },
        { step: "3", label: "Share your link", href: "#" },
      ].map((item) => (
        <Link
          key={item.step}
          href={item.href}
          className="flex items-center gap-2 px-4 py-3 rounded-xl border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 hover:border-orange-200 dark:hover:border-orange-800/40 hover:shadow-sm transition-all group"
        >
          <span className="w-6 h-6 rounded-full bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 text-xs font-black flex items-center justify-center flex-shrink-0 group-hover:bg-orange-100 dark:group-hover:bg-orange-900/40 transition-colors">
            {item.step}
          </span>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 group-hover:text-orange-600 dark:group-hover:text-orange-400 transition-colors">
            {item.label}
          </span>
        </Link>
      ))}
    </div>
  </div>
);

// ─── Customer Empty State ──────────────────────────────────────────────────────

export const CustomerEmptyState = () => (
  <div className="flex flex-col items-center justify-center py-20 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-700/60 bg-gradient-to-b from-slate-50/50 to-white dark:from-slate-900/30 dark:to-slate-900/10">
    <div className="relative mb-6">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-200 dark:shadow-violet-950/30">
        <Calendar className="h-10 w-10 text-white" />
      </div>
      <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-md">
        <Sparkles className="h-4 w-4 text-white" />
      </div>
    </div>

    <h2 className="text-xl font-black text-slate-800 dark:text-white mb-2">
      Book your first service
    </h2>
    <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mb-8 leading-relaxed">
      You have no upcoming appointments. Discover businesses near you and book
      your first session in seconds.
    </p>

    <Link
      href="/portal"
      className="group flex items-center gap-2 bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-bold px-6 py-3 rounded-xl shadow-md shadow-violet-200 dark:shadow-violet-950/30 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200"
    >
      <Sparkles className="h-4 w-4" />
      Browse services
      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
    </Link>
  </div>
);
