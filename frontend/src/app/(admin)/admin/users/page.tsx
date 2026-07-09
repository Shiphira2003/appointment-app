"use client";

import { EmptyState } from "@/components/core/EmptyState";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAdminUsers } from "@/hooks/dashboard/use-admin-dashboard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Search, ArrowLeft } from "lucide-react";
import AdminUserActions from "@/components/admin-sidebar/user-actions";
import { Input } from "@/components/ui/input";
import { ImpersonateButton } from "@/components/admin-sidebar/impersonate-button";
import { Pagination } from "@/components/core/Pagination";
import { Skeleton } from "@/components/ui/skeleton";

const planColors: Record<string, string> = {
  STANDARD: "bg-slate-100 text-slate-700",
  PRO: "bg-blue-100 text-blue-700",
  ULTIMATE: "bg-orange-100 text-orange-700",
};

export default function AdminUsersPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = Number(searchParams.get("page") ?? 1);
  const searchTerm = searchParams.get("search") ?? "";

  const [inputValue, setInputValue] = useState(searchTerm);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  // Debounce the search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchTerm(inputValue);
      // Update URL without full page reload
      const params = new URLSearchParams(window.location.search);
      if (inputValue) {
        params.set("search", inputValue);
      } else {
        params.delete("search");
      }
      params.set("page", "1"); // Reset to first page on new search
      router.replace(`?${params.toString()}`);
    }, 500); // 500ms delay
    return () => clearTimeout(handler);
  }, [inputValue, router]);

  const { data, isPending } = useAdminUsers(page, 20, debouncedSearchTerm);

  const totalPages = data ? Math.ceil(data.total / 20) : 0;

  return (
    <div className="space-y-6">
      <Link
        href="/admin"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft size={16} /> Back to Dashboard
      </Link>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="text-orange-400" size={24} />
            Users
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {data?.total ?? "..."} total users · Page {page} of {totalPages > 0 ? totalPages : "..."}
          </p>
        </div>
        <div className="w-full max-w-sm">
          <Input
            placeholder="Search by name..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </div>
      </div>

      <Card className="border-white/70 bg-white shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Name</TableHead>
                  <TableHead>Clerk ID</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead>Credits</TableHead>
                  <TableHead>Domains</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isPending &&
                  Array.from({ length: 10 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={8}>
                        <Skeleton className="h-8 w-full" />
                      </TableCell>
                    </TableRow>
                  ))}
                {!isPending &&
                  data?.users.map((user) => (
                    <TableRow key={user.id} className="hover:bg-slate-50">
                      <TableCell className="font-medium">{user.fullname}</TableCell>
                      <TableCell className="text-xs text-slate-400 font-mono">
                        {user.clerkId.slice(0, 12)}…
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={
                            user.type === "ADMIN"
                              ? "border-orange-300 text-orange-600 bg-orange-50"
                              : "border-slate-300 text-slate-600"
                          }
                        >
                          {user.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {/* Subscription info not available in new API, can be added later */}
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${planColors.STANDARD}`}>
                          STANDARD
                        </span>
                      </TableCell>
                      <TableCell>0</TableCell>
                      <TableCell>0</TableCell>
                      <TableCell className="text-slate-500 text-sm">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <ImpersonateButton clerkId={user.clerkId} />
                          <AdminUserActions
                            clerkId={user.clerkId}
                            currentType={user.type}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                {!isPending && data?.users.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center">
                      <EmptyState
                        icon={<Search />}
                        title="No users found"
                        description="Your search did not return any users. Try a different name."
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          search={debouncedSearchTerm}
        />
      )}
    </div>
  );
}
