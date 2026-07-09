import { onLoginUser } from "@/actions/auth";
import { ChatProvider } from "@/context/use-chat-context";
import React from "react";
import MobileSidebarShell from "./mobile-sidebar-shell";

export const dynamic = "force-dynamic";

const LayoutInner = async ({ children }: { children: React.ReactNode }) => {
  const authenticated = await onLoginUser();
  if (!authenticated) return null;

  return (
    <ChatProvider>
      <MobileSidebarShell domains={authenticated.domain}>
        {children}
      </MobileSidebarShell>
    </ChatProvider>
  );
};

export default LayoutInner;
