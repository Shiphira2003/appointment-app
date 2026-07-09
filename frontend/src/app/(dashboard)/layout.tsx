import LayoutInner from "@/components/layout/layout-inner";
import React from "react";

export const dynamic = "force-dynamic";

export default function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LayoutInner>{children}</LayoutInner>;
}

