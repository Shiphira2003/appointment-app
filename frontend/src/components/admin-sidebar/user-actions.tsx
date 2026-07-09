"use client";

import { promoteToAdmin, demoteFromAdmin } from "@/actions/admin";
import { useState } from "react";
import { ShieldCheck, ShieldOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  clerkId: string;
  currentType: string;
};

export default function AdminUserActions({ clerkId, currentType }: Props) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const isAdmin = currentType === "ADMIN";

  const handleToggle = async () => {
    setLoading(true);
    try {
      if (isAdmin) {
        await demoteFromAdmin(clerkId);
      } else {
        await promoteToAdmin(clerkId);
      }
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-50 ${
        isAdmin
          ? "bg-red-50 text-red-600 hover:bg-red-100"
          : "bg-orange-50 text-orange-600 hover:bg-orange-100"
      }`}
    >
      {loading ? (
        <Loader2 size={12} className="animate-spin" />
      ) : isAdmin ? (
        <ShieldOff size={12} />
      ) : (
        <ShieldCheck size={12} />
      )}
      {isAdmin ? "Demote" : "Make Admin"}
    </button>
  );
}
