"use client";
import React, { useEffect, useState } from "react";
import { DataTable } from "../table";
import { EMAIL_MARKETING_HEADER } from "@/constants/menu";
import { TableCell, TableHead, TableRow } from "../ui/table";
import { SideSheet } from "../sheet";
import Answers from "./answers";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Card } from "../ui/card";
import { Skeleton } from "../ui/skeleton";
import { useSearchParams, useRouter } from "next/navigation";
import { Pagination } from "../core/Pagination";

type CustomerTableProps = {
  customersData: {
    customers: {
      id: string;
      email: string;
      domainName: string;
    }[];
    total: number;
  };
  onSelect(email: string): void;
  onSelectAll(emails: string[]): void;
  select: string[];
  onId(id: string): void;
  id?: string;
};

export const CustomerTable = ({
  customersData,
  onSelect,
  onSelectAll,
  select,
  onId,
  id,
  isLoading,
}: CustomerTableProps) => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const page = Number(searchParams.get("page") || 1);
  const searchTerm = searchParams.get("search") || "";

  const [inputValue, setInputValue] = useState(searchTerm);
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

  const ITEMS_PER_PAGE = 10;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      if (inputValue !== debouncedSearchTerm) {
        setDebouncedSearchTerm(inputValue);
        const params = new URLSearchParams(window.location.search);
        if (inputValue) {
          params.set("search", inputValue);
        } else {
          params.delete("search");
        }
        params.set("page", "1");
        router.replace(`?${params.toString()}`);
      }
    }, 500);

    return () => clearTimeout(handler);
  }, [inputValue, debouncedSearchTerm, router]);

  const { customers, total } = customersData;
  const allEmails = customers.map((c) => c.email).filter(Boolean);

  const allSelected = allEmails.length > 0 && allEmails.every((email) => select.includes(email));

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      onSelectAll(allEmails);
    } else {
      onSelectAll([]);
    }
  };

  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  return (
    <div className="flex flex-col gap-4">
      <Input
        placeholder="Search customers by email..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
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
          : customers.map((c) => (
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
              <TableCell className="text-right">{c.domainName}</TableCell>
            </TableRow>
          ))}
      </DataTable>
      {totalPages > 1 && (
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          search={debouncedSearchTerm}
        />
      )}
    </div>
  );
};
