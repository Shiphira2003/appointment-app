"use client";
import React, { useMemo, useState } from "react";
import { DataTable } from "../table";
import { EMAIL_MARKETING_HEADER } from "@/constants/menu";
import { TableCell, TableHead, TableRow } from "../ui/table";
import { SideSheet } from "../sheet";
import Answers from "./answers";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Card } from "../ui/card";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";

type CustomerTableProps = {
  domains: {
    customer: {
      Domain: {
        name: string;
      } | null;
      id: string;
      email: string | null;
    }[];
  }[];
  onSelect(email: string): void;
  onSelectAll(emails: string[]): void;
  select: string[];
  onId(id: string): void;
  id?: string;
  isLoading?: boolean;
};

export const CustomerTable = ({
  domains,
  onSelect,
  onSelectAll,
  select,
  onId,
  id,
  isLoading,
}: CustomerTableProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  const filteredCustomers = useMemo(() => {
    const allCustomers = domains.flatMap((domain) => domain.customer);
    if (!searchTerm) {
      return allCustomers;
    }
    return allCustomers.filter((c) =>
      c.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [domains, searchTerm]);

  const paginatedCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    return filteredCustomers.slice(startIndex, endIndex);
  }, [filteredCustomers, currentPage]);

  const allEmails = useMemo(() => {
    return filteredCustomers
      .map((c) => c.email)
      .filter((email): email is string => email !== null);
  }, [filteredCustomers]);

  const allSelected = useMemo(() => {
    if (allEmails.length === 0) return false;
    return allEmails.length > 0 && allEmails.every((email) => select.includes(email));
  }, [allEmails, select]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectAll(allEmails);
    } else {
      onSelectAll([]);
    }
  };

  const totalPages = Math.ceil(filteredCustomers.length / ITEMS_PER_PAGE);

  return (
    <div className="flex flex-col gap-4">
      <Input
        placeholder="Search customers by email..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <DataTable
        headers={[
          <TableHead key="select-all">
            <Checkbox
              id="select-all"
              checked={allSelected}
              onCheckedChange={handleSelectAll}
            />
          </TableHead>,
          ...EMAIL_MARKETING_HEADER.map((header, i) => <TableHead key={i}>{header}</TableHead>),
        ]}
      >
        {isLoading
          ? Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
            <TableRow key={i}>
              <TableCell>
                <Skeleton className="w-5 h-5" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-full" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-8 w-12" />
              </TableCell>
              <TableCell>
                <Skeleton className="h-5 w-full" />
              </TableCell>
            </TableRow>
          ))
          : paginatedCustomers.map((c) => (
            <TableRow key={c.id}>
              <TableCell>
                <Checkbox
                  id={c.id}
                  checked={select.includes(c.email as string)}
                  onCheckedChange={() => onSelect(c.email as string)}
                />
              </TableCell>
              <TableCell>{c.email}</TableCell>
              <TableCell>
                <SideSheet
                  title="Answers"
                  description="Customer answers are stored by the bot when your customers respond back to the questions asked by the bot."
                  trigger={
                    <Card
                      className="bg-grandis py-2 px-4 cursor-pointer text-gray-700 hover:bg-orange"
                      onClick={() => onId(c.id)}
                    >
                      View
                    </Card>
                  }
                >
                  <Answers id={id} />
                </SideSheet>
              </TableCell>
              <TableCell className="text-right">{c.Domain?.name}</TableCell>
            </TableRow>
          ))}
      </DataTable>
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm text-slate-600">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
};
