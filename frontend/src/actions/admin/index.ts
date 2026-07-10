"use server";

import { clerkClient } from "@clerk/nextjs/server";
import { auth } from "@clerk/nextjs/server";
import { getAuthToken } from "@/lib/get-auth-token";

// Guard helper — ensures only admins can run admin actions
async function requireAdmin() {
  const { sessionClaims } = auth();
  if (!sessionClaims) throw new Error("Unauthenticated");
  const meta = sessionClaims.publicMetadata as { role?: string };
  if (meta?.role !== "admin") throw new Error("Forbidden: admin only");
  return sessionClaims;
}
const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

/**
 * Promotes a user to ADMIN. This is a server action that calls the backend API.
 */
export const promoteToAdmin = async (clerkId: string) => {
  try {
    await requireAdmin();
    const token = await getAuthToken();
    const response = await fetch(`${backendUrl}/api/admin/users/${clerkId}/promote`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || "Failed to promote user");
    }
    return { status: 200, message: "User promoted to admin" };
  } catch (error: any) {
    return { status: 500, message: error.message };
  }
};

/**
 * Generates a one-time impersonation token for a user.
 * Only callable by an admin.
 */
export const impersonateUser = async (clerkId: string) => {
  try {
    const adminSession = await requireAdmin();

    // Create the impersonation token
    const { token } = await clerkClient.users.createImpersonationToken(clerkId, {
      userId: adminSession.userId, // The admin's user ID
      expiresInSeconds: 60, // The token is short-lived for security
    });

    return { success: true, token };
  } catch (error: any) {
    console.error("Impersonation failed:", error.message);
    return {
      success: false,
      message: error.message || "Failed to create impersonation token.",
    };
  }
};

/**
 * Demotes an ADMIN back to an owner.
 */
export const demoteFromAdmin = async (clerkId: string) => {
  try {
    await requireAdmin();
    const token = await getAuthToken();
    const response = await fetch(`${backendUrl}/api/admin/users/${clerkId}/demote`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || "Failed to demote user");
    }
    return { status: 200, message: "Admin demoted to regular user" };
  } catch (error: any) {
    return { status: 500, message: error.message };
  }
};

/**
 * Deletes a user. This is a server action that calls the backend API.
 */
export const deleteUser = async (clerkId: string) => {
  try {
    await requireAdmin();
    const token = await getAuthToken();
    const response = await fetch(`${backendUrl}/api/admin/users/${clerkId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) {
      const errorBody = await response.json();
      throw new Error(errorBody.error || "Failed to delete user");
    }
    return { status: 200, message: "User deleted successfully" };
  } catch (error: any) {
    return { status: 500, message: error.message };
  }
};
