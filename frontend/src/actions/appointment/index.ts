"use server";

const backendUrl = process.env.BACKEND_API_URL || "http://localhost:5050";

/**
 * Fetches a domain by its slug (name).
 * TODO: Implement a `GET /api/domains?slug=:slug` endpoint in the backend.
 */
export const onGetDomainBySlug = async (slug: string) => {
  try {
    // Placeholder for backend implementation
    console.warn("onGetDomainBySlug is using a placeholder. Backend endpoint needed.");
    // const response = await fetch(`${backendUrl}/api/domains?slug=${slug}`);
    // if (!response.ok) throw new Error("Failed to fetch domain");
    // return response.json();
    return null; // temporary
  } catch (error) {
    console.error("Error fetching domain by slug:", error);
    return null;
  }
};

/**
 * Registers a customer for a specific domain portal. Finds or creates a customer record.
 * TODO: Implement a `POST /api/customers/register` endpoint in the backend.
 */
export const onRegisterPortalCustomer = async (domainId: string, email: string) => {
  try {
    // Placeholder for backend implementation
    console.warn("onRegisterPortalCustomer is using a placeholder. Backend endpoint needed.");
    // const response = await fetch(`${backendUrl}/api/customers/register`, {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ domainId, email }),
    // });
    // if (!response.ok) throw new Error("Failed to register customer");
    // return response.json();
    return null; // temporary
  } catch (error) {
    console.error("Error registering portal customer:", error);
    return null;
  }
};

/**
 * Books a new appointment by calling the backend's core transaction endpoint.
 */
export const onBookNewAppointment = async (
  domainId: string,
  serviceId: string,
  customerId: string,
  scheduledAt: string,
  notes?: string
) => {
  try {
    const response = await fetch(`${backendUrl}/api/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId,
        serviceId,
        customerId,
        scheduledAt,
        notes,
      }),
    });

    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || "Failed to book appointment");
    }

    const data = await response.json();
    return { status: 201, message: "Booking created", appointment: data.appointment };
  } catch (error) {
    console.error("Error booking new appointment:", error);
    // Re-throw or return a structured error for the client to handle
    return { status: 500, message: (error as Error).message };
  }
};

/**
 * Fetches all appointments for a given business domain.
 * This now calls the existing backend endpoint.
 */
export const onGetAllDomainBookings = async (domainId: string) => {
  try {
    const response = await fetch(`${backendUrl}/api/business/${domainId}/appointments`);

    if (!response.ok) {
      throw new Error("Failed to fetch domain bookings");
    }

    const data = await response.json();
    // The original function returned { slot, date }, let's adapt to the new, richer format.
    // This might require UI updates, but for now, we return the full data.
    return data.appointments;
  } catch (error) {
    console.error("Error fetching domain bookings:", error);
    return null;
  }
};

/**
 * Fetches all appointments for the currently logged-in customer.
 * This uses the `/api/dashboard/customer/:clerkId` endpoint.
 */
export const onGetAllBookingsForCurrentUser = async (clerkId: string) => {
  try {
    const response = await fetch(`${backendUrl}/api/dashboard/customer/${clerkId}`);
    if (!response.ok) throw new Error("Failed to fetch user bookings");

    const data = await response.json();
    // The endpoint returns { upcoming, past }, so we combine them.
    return { bookings: [...data.upcoming, ...data.past] };
  } catch (error) {
    console.error("Error fetching current user bookings:", error);
    return null;
  }
};
