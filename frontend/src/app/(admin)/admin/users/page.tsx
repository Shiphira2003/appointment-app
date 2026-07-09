import { getAllUsers } from "@/actions/admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";
import AdminUserActions from "@/components/admin-sidebar/user-actions";

const planColors: Record<string, string> = {
  STANDARD: "bg-slate-100 text-slate-700",
  PRO: "bg-blue-100 text-blue-700",
  ULTIMATE: "bg-orange-100 text-orange-700",
};

type PageProps = {
  searchParams: { page?: string };
};

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const page = Number(searchParams.page ?? 1);
  const data = await getAllUsers(page, 20);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="text-orange-400" size={24} />
            Users
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {data.total} total users · Page {data.page} of {data.pages}
          </p>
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
                {data.users.map((user) => (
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
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${planColors[user.subscription?.plan ?? "STANDARD"] ?? planColors.STANDARD}`}
                      >
                        {user.subscription?.plan ?? "STANDARD"}
                      </span>
                    </TableCell>
                    <TableCell>{user.subscription?.credits ?? 0}</TableCell>
                    <TableCell>{user._count.domains}</TableCell>
                    <TableCell className="text-slate-500 text-sm">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <AdminUserActions
                        clerkId={user.clerkId}
                        currentType={user.type}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Pagination */}
      {data.pages > 1 && (
        <div className="flex gap-2 justify-center">
          {Array.from({ length: data.pages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`?page=${p}`}
              className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                p === data.page
                  ? "bg-orange-400 text-white"
                  : "bg-white text-slate-600 border hover:bg-slate-50"
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
