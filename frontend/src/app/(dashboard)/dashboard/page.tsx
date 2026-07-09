import { currentUser } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import { getDashboardAnalyticsData } from "@/actions/dashboard";
import InfoBar from "@/components/infobar";
import { BusinessOwnerDashboard } from "@/components/dashboard/owner-dashboard";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";

export const dynamic = "force-dynamic";

/**
 * Dashboard page — role-based rendering.
 *
 * User role is read from Clerk publicMetadata.userType:
 *   "owner"    → Business Owner Dashboard (stats, drag-and-drop calendar, staff, customers)
 *   "customer" → Customer Dashboard (upcoming/past appointments, quick book, reschedule/cancel)
 *
 * Falls back to DB `type` field via the user object if metadata is absent.
 */
const Page = async () => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  // Resolve role from Clerk publicMetadata first, then fall back to a default
  const meta = (user.publicMetadata ?? {}) as { userType?: string };
  const userType: string = meta.userType ?? "owner"; // default to owner view for existing accounts

  const fullName =
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.emailAddresses[0]?.emailAddress ||
    "User";

  // Only fetch analytics for owners (heavy query)
  const analyticsData = userType === "owner" ? await getDashboardAnalyticsData() : null;

  return (
    <>
      <InfoBar />
      <div className="overflow-y-auto w-full flex-1 h-0 px-3 sm:px-5 pt-2">
        {userType === "customer" ? (
          <CustomerDashboard clerkId={user.id} fullName={fullName} />
        ) : (
          <BusinessOwnerDashboard clerkId={user.id} analyticsData={analyticsData} />
        )}
      </div>
    </>
  );
};

export default Page;
