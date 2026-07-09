"use server";

import { AvailableSlot } from "../../../../backend/src/lib/booking-engine";

type AvailabilityResponse = {
  slots: AvailableSlot[];
};

/**
 * Fetches available appointment slots for a given service and date by calling the backend API.
 *
 * @param domainId The ID of the business domain.
 * @param serviceId The ID of the service being booked.
* @param dateStr The target date in 'YYYY-MM-DD' or ISO string format.
 * @param staffId Optional ID of a specific staff member.
 * @returns A promise that resolves to an array of available slots.
 */
export const getAvailableSlotsForDate = async (
  domainId: string,
  serviceId: string,
  dateStr: string,
  staffId?: string
) => {
  try {
    const backendUrl = process.env.BACKEND_API_URL || "http://localhost:5050";
    const params = new URLSearchParams({ domainId, serviceId, date: dateStr });
    if (staffId) params.append("staffId", staffId);

    const response = await fetch(`${backendUrl}/api/availability?${params.toString()}`);

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || "Failed to fetch availability");
    }
    const data: AvailabilityResponse = await response.json();
    return data.slots;
  } catch (error) {
    console.error("Error calculating slots:", error);
    return [];
  }
};
