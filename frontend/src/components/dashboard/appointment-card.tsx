"use client";

import React, { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useAppointmentHistory } from "@/hooks/use-appointment-history";
import { JoinedAppointment } from "@/types";
import { 
  Clock, 
  User, 
  ChevronDown, 
  Activity, 
  Calendar, 
  AlertCircle,
  FileText
} from "lucide-react";

// Status configuration map for beautiful micro-badges
const STATUS_STYLES: Record<string, { badge: string; text: string; dot: string }> = {
  SCHEDULED: { 
    badge: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/20 dark:text-orange-400 dark:border-orange-900/30", 
    text: "text-orange-700 dark:text-orange-400",
    dot: "bg-orange-500" 
  },
  CONFIRMED: { 
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30", 
    text: "text-emerald-700 dark:text-emerald-400",
    dot: "bg-emerald-500" 
  },
  RESCHEDULED: { 
    badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30", 
    text: "text-blue-700 dark:text-blue-400",
    dot: "bg-blue-500" 
  },
  CANCELLED: { 
    badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-400 dark:border-rose-900/30", 
    text: "text-rose-700 dark:text-rose-400",
    dot: "bg-rose-500" 
  },
  COMPLETED: { 
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30", 
    text: "text-indigo-700 dark:text-indigo-400",
    dot: "bg-indigo-500" 
  },
  NO_SHOW: { 
    badge: "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/40 dark:text-slate-400 dark:border-slate-800/50", 
    text: "text-slate-700 dark:text-slate-400",
    dot: "bg-slate-400" 
  },
};

// Event types config for audit log rendering
const EVENT_STYLES: Record<string, { label: string; color: string }> = {
  CREATED: { label: "Created", color: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  CONFIRMED: { label: "Confirmed", color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300" },
  STATUS_CHANGE: { label: "Status Updated", color: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  RESCHEDULED: { label: "Rescheduled", color: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300" },
  CANCELLED: { label: "Cancelled", color: "bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-300" },
  REMINDER_SENT: { label: "Reminder Sent", color: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300" },
};

interface AppointmentCardProps {
  appointment: JoinedAppointment;
  timezone?: string;
}

export const AppointmentCard = ({ appointment, timezone = "Africa/Nairobi" }: AppointmentCardProps) => {
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Lazily query appointment history only when the activity log dropdown is open
  const { data: historyData, isLoading: historyLoading } = useAppointmentHistory(
    isHistoryOpen ? appointment.id : undefined
  );

  const style = STATUS_STYLES[appointment.status] ?? STATUS_STYLES.SCHEDULED;

  // Format scheduled date using the domain's timezone setting
  const formattedDateTime = (() => {
    try {
      return new Date(appointment.scheduledAt).toLocaleString("en-US", {
        timeZone: timezone,
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch (e) {
      // Fallback in case timezone string is invalid
      return new Date(appointment.scheduledAt).toLocaleString("en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    }
  })();

  return (
    <Card className="overflow-hidden border border-slate-100 dark:border-slate-800/60 bg-white dark:bg-slate-900/60 shadow-sm transition-all duration-300 hover:shadow-md hover:border-slate-200 dark:hover:border-slate-700/60">
      <CardContent className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-50 dark:border-slate-800/40">
          <div className="space-y-1">
            <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 tracking-tight">
              {appointment.serviceName ?? "Unassigned Service"}
            </h4>
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 flex-shrink-0" />
              <span>{appointment.durationMins} mins</span>
              {appointment.servicePrice !== null && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">·</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    KES {appointment.servicePrice}
                  </span>
                </>
              )}
            </div>
          </div>
          
          <Badge variant="outline" className={`h-6 text-[10px] font-bold px-2 rounded-full whitespace-nowrap flex items-center gap-1.5 ${style.badge}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
            {appointment.status}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 py-3 text-sm text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center flex-shrink-0 text-slate-400">
              <User className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Staff Member</p>
              <p className="font-medium text-slate-700 dark:text-slate-300 truncate">
                {appointment.staffName ?? "No staff assigned"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-slate-50 dark:bg-slate-800/50 flex items-center justify-center flex-shrink-0 text-slate-400">
              <Calendar className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Scheduled For</p>
              <p className="font-medium text-slate-700 dark:text-slate-300">
                {formattedDateTime}
              </p>
            </div>
          </div>
        </div>

        {appointment.notes && (
          <div className="flex items-start gap-2 rounded-lg bg-slate-50/50 dark:bg-slate-800/20 p-2.5 mb-3 border border-slate-100/50 dark:border-slate-800/30">
            <FileText className="h-3.5 w-3.5 text-slate-400 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-slate-500 italic leading-relaxed truncate-2-lines">
              {appointment.notes}
            </p>
          </div>
        )}

        {appointment.status === "CANCELLED" && appointment.cancellationReason && (
          <div className="flex items-start gap-2 rounded-lg bg-rose-50/20 dark:bg-rose-950/10 p-2.5 mb-3 border border-rose-100/30 dark:border-rose-900/10">
            <AlertCircle className="h-3.5 w-3.5 text-rose-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              Reason: {appointment.cancellationReason}
            </p>
          </div>
        )}

        {/* Activity Log dropdown */}
        <Collapsible open={isHistoryOpen} onOpenChange={setIsHistoryOpen} className="mt-2">
          <CollapsibleTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm" 
              className="w-full flex items-center justify-between h-8 px-2 text-xs font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/30"
            >
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-slate-400" />
                Activity Log
              </span>
              <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${isHistoryOpen ? "rotate-180" : ""}`} />
            </Button>
          </CollapsibleTrigger>
          
          <CollapsibleContent className="pt-2">
            <div className="rounded-lg border border-slate-100/60 dark:border-slate-800/40 bg-slate-50/30 dark:bg-slate-950/20 p-3 space-y-3">
              {historyLoading ? (
                <div className="space-y-2">
                  <div className="h-5 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse" />
                  <div className="h-5 bg-slate-100 dark:bg-slate-800/50 rounded animate-pulse" />
                </div>
              ) : historyData?.history && historyData.history.length > 0 ? (
                <div className="relative border-l border-slate-100 dark:border-slate-800/60 ml-1.5 pl-4 space-y-3.5">
                  {historyData.history.map((log) => {
                    const eventStyle = EVENT_STYLES[log.event] ?? { label: log.event, color: "bg-slate-100 text-slate-800" };
                    return (
                      <div key={log.id} className="relative group">
                        <div className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full border border-white dark:border-slate-900 bg-slate-300 dark:bg-slate-700 group-hover:bg-orange-500 transition-colors" />
                        <div className="flex flex-col gap-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${eventStyle.color}`}>
                              {eventStyle.label}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(log.createdAt).toLocaleString("en-US", {
                                timeZone: timezone,
                                dateStyle: "short",
                                timeStyle: "short",
                              })}
                            </span>
                          </div>
                          {log.details && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                              {log.details}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-xs text-slate-400 py-1">No activities logged yet</p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
};
