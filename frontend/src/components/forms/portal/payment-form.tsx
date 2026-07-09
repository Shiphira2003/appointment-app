"use client";
import React from "react";
import { Button } from "@/components/ui/button";

type CustomerPaymentFormProps = {
  onNext(): void;
};

export const CustomerPaymentForm = ({ onNext }: CustomerPaymentFormProps) => {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-slate-500 dark:text-slate-400 text-sm">
        Payment processing has been removed. Click below to confirm your appointment.
      </p>
      <Button type="button" className="w-full mt-2" onClick={onNext}>
        Confirm Appointment
      </Button>
    </div>
  );
};
