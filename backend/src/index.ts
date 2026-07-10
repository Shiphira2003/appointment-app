"use server";

import { getAuthToken } from "@/lib/get-auth-token";

const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

/**
 * Disconnects Google Calendar for a given domain by calling the backend API.
 */
export const onDisconnectGoogleCalendar = async (domainId: string) => {
    try {
        const token = await getAuthToken();
        const response = await fetch(`${backendUrl}/api/google-calendar/disconnect/${domainId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) {
            const errorBody = await response.json();
            throw new Error(errorBody.error || "Failed to disconnect Google Calendar");
        }

        const data = await response.json();
        return { status: 200, message: data.message };
    } catch (error: any) {
        return { status: 500, message: error.message };
    }
};