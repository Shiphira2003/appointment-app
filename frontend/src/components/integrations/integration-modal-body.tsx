import { CheckCircle2Icon } from "lucide-react";
import React from "react";
import { Button } from "../ui/button";

type IntegrationModalBodyProps = {
  type: string;
  connections: {
    [key in "stripe"]: boolean;
  };
};

export const IntegrationModalBody = ({
  type,
  connections,
}: IntegrationModalBodyProps) => {
  switch (type) {
    case "stripe":
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/40 p-4 text-sm text-amber-700 dark:text-amber-400">
            <p className="font-semibold mb-1">Payment integrations removed</p>
            <p>NexSched is now free to use. Stripe integration has been discontinued.</p>
          </div>
          {[
            "Appointment scheduling — free",
            "Staff management — free",
            "Customer history — free",
            "Automated reminders — free",
          ].map((item, key) => (
            <div key={key} className="flex gap-2 items-center pl-3">
              <CheckCircle2Icon className="text-emerald-500 h-4 w-4" />
              <p className="text-sm">{item}</p>
            </div>
          ))}
        </div>
      );
    default:
      return <></>;
  }
};
