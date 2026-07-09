"use client";

import SideBar from "@/components/sidebar";
import { Menu, X } from "lucide-react";
import React, { useState } from "react";

type Domain = { id: string; name: string; icon: string };

type Props = {
  children: React.ReactNode;
  domains: Domain[] | null | undefined;
};

const MobileSidebarShell = ({ children, domains }: Props) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-full overflow-hidden" suppressHydrationWarning>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — off-canvas on mobile, fixed on desktop */}
      <div
        className={`fixed md:relative z-50 h-full transition-transform duration-300
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        {/* Mobile close button */}
        <button
          className="absolute top-4 right-[-40px] z-50 flex md:hidden items-center justify-center w-8 h-8 bg-white rounded-full shadow"
          onClick={() => setSidebarOpen(false)}
        >
          <X size={16} />
        </button>
        <SideBar domains={domains} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Mobile top bar with hamburger */}
        <div className="flex items-center gap-3 px-4 py-3 border-b bg-white/80 backdrop-blur md:hidden">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1 rounded-md text-slate-600 hover:bg-slate-100"
          >
            <Menu size={22} />
          </button>
          <span className="font-bold text-lg text-slate-900">
            Nex<span className="text-orange-400">Sched</span>
          </span>
        </div>

        {/* Page content */}
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 md:px-4 pt-2">
          {children}
        </div>
      </div>
    </div>
  );
};

export default MobileSidebarShell;
