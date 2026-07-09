import React, { useState } from "react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCancelAppointment } from "@/hooks/dashboard/use-customer-dashboard";
import { Loader } from "../loader";

type CancelAppointmentButtonProps = {
    appointmentId: string;
    triggerButtonText?: string;
    variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
};

/**
 * A button that, when clicked, opens a confirmation dialog for cancelling an appointment.
 * Allows the user to optionally provide a reason for cancellation.
 */
export const CancelAppointmentButtonWithConfirmation: React.FC<
    CancelAppointmentButtonProps
> = ({ appointmentId, triggerButtonText = "Cancel Appointment", variant = "destructive" }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [cancellationReason, setCancellationReason] = useState("");
    const { mutate: cancelAppointment, isPending } = useCancelAppointment();

    const handleCancel = () => {
        cancelAppointment(
            { appointmentId, reason: cancellationReason || undefined },
            {
                onSuccess: () => {
                    setIsOpen(false); // Close dialog on success
                    setCancellationReason(""); // Clear reason
                },
            }
        );
    };

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button variant={variant} disabled={isPending}>
                    {triggerButtonText}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently cancel your
                        appointment.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="grid gap-2">
                    <Label htmlFor="cancellationReason">Reason for cancellation (optional)</Label>
                    <Input
                        id="cancellationReason"
                        placeholder="e.g., scheduling conflict, changed my mind"
                        value={cancellationReason}
                        onChange={(e) => setCancellationReason(e.target.value)}
                        disabled={isPending}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Nevermind</AlertDialogCancel>
                    <AlertDialogAction onClick={handleCancel} disabled={isPending}>
                        <Loader loading={isPending}>Yes, cancel appointment</Loader>
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};