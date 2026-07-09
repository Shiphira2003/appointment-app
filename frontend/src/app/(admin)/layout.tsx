import { onLoginUser } from "@/actions/auth";
import AdminSidebar from "@/components/admin-sidebar";
import { redirect } from "next/navigation";
import React from "react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await onLoginUser();
  // Extra server-side guard (middleware already blocks, but belt-and-suspenders)
  if (!authenticated || !("user" in authenticated) || (authenticated as { user: { type: string } }).user.type !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
      <AdminSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="px-4 sm:px-6 lg:px-8 py-6">{children}</div>
      </main>
    </div>
  );
}
