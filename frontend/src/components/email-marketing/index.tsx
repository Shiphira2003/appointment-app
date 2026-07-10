"use client";
eimport {
  useEmailMarketingActions,
    useEmailMarketingForms,
} from "@/hooks/email-marketing/use-marketing";
import React, { useMemo, useState } from "react";
import { CustomerTable } from "./customer-table";
import { Button } from "../ui/button";
import { Pencil, Plus, Send as SendIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardTitle } from "../ui/card";
import { Loader } from "../loader";
import { cn, getMonthName } from "@/lib/utils";
import CalIcon from "@/icons/cal";
import PersonIcon from "@/icons/person-icon";
import { EditEmailModal } from "./EditEmailModal";
import { CreateCampaignModal } from "./CreateCampaignModal";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PosterGenerator } from "../marketing/PosterGenerator";

type Props = {
  customersData: {
    customers: {
      id: string;
      email: string;
      domainName: string;
    }[];
    total: number;
  };
  campaigns: {
    name: string;
    id: string;
    customers: string[];
    createdAt: Date;
  }[];
};

const EmailMarketing = ({ campaigns, customersData }: Props) => {
  const { forms } = useEmailMarketingForms();
  const { state, actions } = useEmailMarketingActions();
  const [sendingCampaignId, setSendingCampaignId] = useState<string | null>(null);

  const handleBulkEmail = async (customers: string[], campaignId: string) => {
    setSendingCampaignId(campaignId);
    console.log(customers, campaignId);
    try {
      await actions.onBulkEmail(customers, campaignId);
    } catch (error) {
      // Error is likely handled in the hook with a toast, but we could add more here if needed.
      console.error("Failed to send bulk email:", error);
    } finally {
      setSendingCampaignId(null);
    }
  };

  return (
    <div className="w-full flex-1 h-0 grid grid-cols-1 lg:grid-cols-2 gap-10">
      <CustomerTable
        customersData={customersData}
        onId={actions.setAnswersId}
        onSelect={actions.onToggleEmailSelection}
        onSelectAll={actions.onSelectAllEmails}
        select={state.selectedEmails}
        id={state.answersId}
      />
      <Tabs defaultValue="campaigns" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="campaigns">Email Campaigns</TabsTrigger>
          <TabsTrigger value="tools">Marketing Tools</TabsTrigger>
        </TabsList>
        <TabsContent value="campaigns">
          <div>
            <div className="flex gap-3 justify-end">
              <Button
                disabled={state.selectedEmails.length == 0 || state.addCustomerLoading}
                onClick={actions.onAddCustomersToCampaign}
              >
                {state.addCustomerLoading ? <Loader loading /> : <Plus />}
                {state.addCustomerLoading ? "Adding..." : "Add to campaign"}
              </Button>
              <CreateCampaignModal
                register={forms.campaign.register}
                errors={forms.campaign.errors}
                loading={forms.campaign.loading}
                onCreateCampaign={forms.campaign.onSubmit}
              />
            </div>
            <div className="flex flex-col items-end mt-5 gap-3">
              {campaigns &&
                campaigns.map((camp, i) => (
                  <Card
                    key={camp.id}
                    className={cn(
                      "p-5 min-w-[600px] cursor-pointer",
                      state.selectedCampaignId == camp.id ? "bg-gray-50" : ""
                    )}
                    onClick={() => actions.onSelectCampaign(camp.id)}
                  >
                    <Loader loading={state.addCustomerLoading}>
                      <CardContent className="p-0 flex flex-col items-center gap-3">
                        <div className="flex w-full justify-between items-center">
                          <div className="flex gap-2 items-center">
                            <CalIcon />
                            <CardDescription>
                              Created {getMonthName(camp.createdAt.getMonth())}{" "}
                              {camp.createdAt.getDate()}th
                            </CardDescription>
                          </div>
                          <div className="flex gap-2">
                            <PersonIcon />
                            <CardDescription>
                              {camp.customers.length} customers added
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex w-full justify-between items-center">
                          <CardTitle className="text-xl">{camp.name}</CardTitle>
                          <div className="flex gap-3">
                            <EditEmailModal
                              id={camp.id}
                              register={forms.email.register}
                              errors={forms.email.errors}
                              setDefault={forms.email.setValue}
                              onCreate={() => forms.email.onSubmit(camp.id)}
                            />
                            <Button
                              disabled={sendingCampaignId === camp.id}
                              className="rounded-lg gap-2"
                              onClick={() =>
                                handleBulkEmail(
                                  campaigns[i].customers.map((c) => c),
                                  camp.id
                                )
                              }
                            >
                              {sendingCampaignId === camp.id ? (
                                <Loader loading={true} />
                              ) : (
                                <SendIcon size={16} />
                              )}
                              {sendingCampaignId === camp.id ? "Sending..." : "Send"}
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Loader>
                  </Card>
                ))}
            </div>
          </div>
        </TabsContent>
        <TabsContent value="tools">
          {/* {currentDomain && (
            <PosterGenerator
              domainId={currentDomain.id}
              domainName={currentDomain.name}
            />
          )} */}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EmailMarketing;
