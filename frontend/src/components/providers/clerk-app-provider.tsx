"use client";

import { ClerkProvider } from "@clerk/nextjs";
import { ReactNode } from "react";

type ClerkAppProviderProps = {
  children: ReactNode;
};

export default function ClerkAppProvider({ children }: ClerkAppProviderProps) {
  return <ClerkProvider>{children}</ClerkProvider>;
}
