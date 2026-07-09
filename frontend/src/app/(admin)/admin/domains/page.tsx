import { getAllDomains } from "@/actions/admin";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";
import { Globe } from "lucide-react";
import Image from "next/image";

export default async function AdminDomainsPage() {
  const domains = await getAllDomains();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Globe className="text-orange-400" size={24} />
          All Domains
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {domains.length} domains registered across all users
        </p>
      </div>

      <Card className="border-white/70 bg-white shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>Domain</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Customers</TableHead>
                  <TableHead>Appointments</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {domains.map((domain) => (
                  <TableRow key={domain.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {domain.icon ? (
                          <Image
                            src={domain.icon}
                            alt={domain.name}
                            width={32}
                            height={32}
                            className="rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-orange-100 flex items-center justify-center">
                            <Globe size={14} className="text-orange-400" />
                          </div>
                        )}
                        <span className="font-medium text-slate-900">
                          {domain.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">
                      {domain.User?.fullname ?? "—"}
                    </TableCell>
                    <TableCell>{domain._count.customer}</TableCell>
                    <TableCell>{domain._count.appointments}</TableCell>
                  </TableRow>
                ))}
                {domains.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={4}
                      className="text-center py-10 text-slate-400"
                    >
                      No domains found
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
