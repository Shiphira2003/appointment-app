"use server";

import { onGetDomainServices } from "../bot";

/**
 * Creates an appointment by calling the backend API.
 * This is intended to be used by the AI chatbot tool.
 *
 * @param domainId The ID of the business domain.
 * @param serviceName The name of the service being booked.
 * @param date The date of the appointment (YYYY-MM-DD).
 * @param startTime The start time of the appointment (HH:MM).
 * @param customerName The name of the customer.
 * @param customerEmail The email of the customer.
 * @returns A success or error message.
 */
export const onCreateAppointment = async (
    domainId: string,
    serviceName: string,
    date: string,
    startTime: string,
    customerName: string,
    customerEmail: string
) => {
    const allServices = await onGetDomainServices(domainId);
    const service = allServices?.find(
        (s) => s.name.toLowerCase() === serviceName.toLowerCase()
    );

    if (!service) {
        return { error: `Service "${serviceName}" not found.` };
    }

    const startDateTime = new Date(`${date}T${startTime}:00`);

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";
    const response = await fetch(`${backendUrl}/api/appointments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            serviceId: service.id,
            startTime: startDateTime.toISOString(),
            customerName,
            customerEmail,
        }),
    });

    return response.json();
};