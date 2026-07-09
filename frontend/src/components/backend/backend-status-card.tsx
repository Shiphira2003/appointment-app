"use client";

import React from "react";
import { getBackendHealth } from "@/lib/api";

export const BackendStatusCard = () => {
  const [status, setStatus] = React.useState<string>("loading");
  const [service, setService] = React.useState<string>("backend");

  React.useEffect(() => {
    let mounted = true;

    getBackendHealth()
      .then((response) => {
        if (!mounted) return;
        setStatus(response.status);
        setService(response.service);
      })
      .catch(() => {
        if (!mounted) return;
        setStatus("offline");
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="rounded-2xl border border-white/70 bg-white/90 p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <p className="text-sm font-medium text-slate-500">Backend status</p>
      <div className="mt-2 flex items-center gap-3">
        <span
          className={`h-3 w-3 rounded-full ${
            status === "ok" ? "bg-emerald-500" : status === "offline" ? "bg-red-500" : "bg-amber-500"
          }`}
        />
        <p className="text-lg font-semibold text-slate-950 capitalize">{status}</p>
      </div>
      <p className="mt-2 text-sm text-slate-600">Connected to {service} through the shared API helper.</p>
    </div>
  );
};
