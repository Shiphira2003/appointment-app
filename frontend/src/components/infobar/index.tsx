import React from "react";
import BreadCrumb from "./bread-crumb";
import { Card } from "../ui/card";
import { Headphones, Star, Trash } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { currentUser } from "@clerk/nextjs";
import { headers } from "next/headers";
import Link from "next/link";

type Props = {};

const InfoBar = async (props: Props) => {
  await headers();
  const user = await currentUser();

  const userInitials = user?.firstName && user?.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`.toUpperCase()
    : user?.emailAddresses[0]?.emailAddress?.slice(0, 2).toUpperCase() || "US";

  return (
    <div className="flex w-full justify-between items-center py-1 mb-4 sm:mb-8 gap-2">
      <div className="min-w-0 flex-1">
        <BreadCrumb />
      </div>
      <div className="flex gap-2 sm:gap-3 items-center shrink-0">
        <div className="hidden sm:block">
          <Card className="rounded-xl flex gap-3 py-2.5 px-4 text-slate-400 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
            <button title="Clear History" className="hover:text-red-500 transition-colors">
              <Trash size={18} />
            </button>
            <button title="View Starred" className="hover:text-amber-500 transition-colors">
              <Star size={18} />
            </button>
          </Card>
        </div>
        
        <Link href="/settings" title="Customer Support">
          <Avatar className="cursor-pointer hover:opacity-90 transition-opacity">
            <AvatarFallback className="bg-orange-500 text-white">
              <Headphones size={18} />
            </AvatarFallback>
          </Avatar>
        </Link>

        <Avatar className="hidden sm:flex ring-2 ring-slate-100 dark:ring-slate-800">
          {user?.imageUrl ? (
            <AvatarImage src={user.imageUrl} alt={user.firstName || "User"} />
          ) : null}
          <AvatarFallback className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold text-sm">
            {userInitials}
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
};

export default InfoBar;
