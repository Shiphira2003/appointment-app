import { Loader } from "@/components/loader";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import React, { useEffect, useState } from "react";
import { FieldValues, UseFormRegister } from "react-hook-form";
import { getAvailableSlotsForDate } from "@/actions/appointment/availability";
import { AvailableSlot } from "../../../../../backend/src/lib/booking-engine";

type Props = {
  date: Date | undefined;
  onBooking: React.Dispatch<React.SetStateAction<Date | undefined>>;
  onBack(): void;
  register: UseFormRegister<FieldValues>;
  onSlot(slot: string): void; // The slot will be the full ISO string
  currentSlot?: string;
  loading: boolean;
  domainId: string;
  serviceId: string;
  serviceName?: string;
  serviceDescription?: string;
};

const BookAppointmentDate = ({
  date,
  onBooking,
  onBack,
  register,
  onSlot,
  currentSlot,
  loading,
  domainId,
  serviceId,
  serviceName,
  serviceDescription,
}: Props) => {
  const [availableSlots, setAvailableSlots] = useState<AvailableSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  useEffect(() => {
    if (!date || !domainId || !serviceId) return;

    const fetchSlots = async () => {
      setSlotsLoading(true);
      const slots = await getAvailableSlotsForDate(domainId, serviceId, date.toISOString());
      setAvailableSlots(slots);
      setSlotsLoading(false);
    };

    fetchSlots();
  }, [date, domainId, serviceId]);

  return (
    <div className="flex flex-col gap-5 justify-center">
      <div className="flex justify-center">
        <h2 className="text-4xl font-bold mb-5">Select a Date & Time</h2>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Column: Calendar and Details */}
        <div className="flex flex-col gap-y-6">
          <Calendar
            mode="single"
            selected={date}
            onSelect={onBooking}
            className="rounded-md border"
          />
          <div className="p-4 border rounded-md">
            <h6 className="text-lg font-semibold">{serviceName || "Selected Service"}</h6>
            <CardDescription>
              {serviceDescription ||
                "Please select a date to see available times for your appointment."}
            </CardDescription>
          </div>
        </div>

        {/* Right Column: Time Slots */}
        <div className="flex flex-col gap-4 max-h-[400px] overflow-y-auto pr-2">
          {slotsLoading && <Loader loading={true} />}
          {!slotsLoading && availableSlots.length > 0 && (
            availableSlots.map((slot, key) => (
              <Label htmlFor={`slot-${key}`} key={key}>
                <Card
                  onClick={() => onSlot(slot.start)} // Pass the full ISO string
                  className={cn(
                    currentSlot === slot.start ? "bg-grandis" : "bg-peach",
                    "cursor-pointer border-orange hover:bg-grandis transition duration-150 ease-in-out px-10 py-4"
                  )}
                >
                  <Input
                    className="hidden"
                    type="radio"
                    value={slot.start} // The value of the radio is the ISO string
                    {...register("slot")}
                    id={`slot-${key}`}
                  />
                  {slot.startLocal} {/* Display the user-friendly local time */}
                </Card>
              </Label>
            ))
          )}
          {!slotsLoading && availableSlots.length === 0 && date && (
            <CardDescription>No available slots for this day.</CardDescription>
          )}
        </div>
      </div>
      <div className="flex gap-5 justify-center mt-5">
        <Button type="button" onClick={onBack} variant={"outline"}>
          Back
        </Button>
        <Button>
          <Loader loading={loading}>Book Now</Loader>
        </Button>
      </div>
    </div>
  );
};

export default BookAppointmentDate;
