import { onGetAllCampaigns } from "@/actions/mail";
import { getPaginatedCustomers } from "@/actions/mail";
import EmailMarketing from "@/components/email-marketing";
import InfoBar from "@/components/infobar";
import { currentUser } from "@clerk/nextjs";
import React from "react";
import { getPrimaryDomain } from "@/actions/settings";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: {
    page?: string;
    search?: string;
  };
};

const Page = async ({ searchParams }: Props) => {
  const user = await currentUser();
  if (!user) return null;

  const page = Number(searchParams.page) || 1;
  const search = searchParams.search || undefined;

  // We need the user's primary domain to fetch customers for.
  const primaryDomain = await getPrimaryDomain(user.id);
  if (!primaryDomain) {
    // Handle case where user has no domains yet
    return <div>Please set up a business domain first.</div>;
  }

  const [customersData, campaignsData] = await Promise.all([
    getPaginatedCustomers(primaryDomain.id, page, 10, search),
    onGetAllCampaigns(user.id),
  ]);

  return (
    <>
      <InfoBar></InfoBar>
      <EmailMarketing campaigns={campaignsData?.campaign || []} customersData={customersData} />
    </>
  );
};

export default Page;
