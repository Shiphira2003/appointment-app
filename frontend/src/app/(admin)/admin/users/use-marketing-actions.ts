import { useState } from "react";
import { useRouter } from "next/navigation";
import { onAddCustomersToEmail, onBulkMailer } from "@/actions/mail";
import { useToast } from "../use-toast";

/**
 * Manages state and actions for the email marketing page, such as
 * customer selection, campaign selection, and sending emails.
 */
export const useEmailMarketingActions = () => {
    const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
    const [selectedCampaignId, setSelectedCampaignId] = useState<string | undefined>();
    const [addCustomerLoading, setAddCustomerLoading] = useState(false);
    const [answersId, setAnswersId] = useState<string | undefined>();
    const { toast } = useToast();
    const router = useRouter();

    const onToggleEmailSelection = (email: string) => {
        const isAlreadySelected = selectedEmails.includes(email);
        if (isAlreadySelected) {
            setSelectedEmails(selectedEmails.filter((e) => e !== email));
        } else {
            setSelectedEmails((prev) => [...prev, email]);
        }
    };

    const onSelectAllEmails = (emails: string[]) => {
        setSelectedEmails(emails);
    };

    const onSelectCampaign = (id: string) => {
        setSelectedCampaignId(id);
    };

    const onAddCustomersToCampaign = async () => {
        if (!selectedCampaignId) {
            toast({ title: "Error", description: "Please select a campaign first.", variant: "destructive" });
            return;
        }
        setAddCustomerLoading(true);
        const response = await onAddCustomersToEmail(selectedEmails, selectedCampaignId);
        if (response) {
            toast({ title: "Success", description: response.message });
            setSelectedCampaignId(undefined); // Deselect campaign after adding
            router.refresh();
        }
        setAddCustomerLoading(false);
    };

    const onBulkEmail = async (emails: string[], campaignId: string) => {
        const response = await onBulkMailer(emails, campaignId);
        if (response) {
            toast({ title: "Success", description: response.message });
            router.refresh();
        }
    };

    return {
        state: {
            selectedEmails,
            selectedCampaignId,
            addCustomerLoading,
            answersId,
        },
        actions: {
            onToggleEmailSelection,
            onSelectAllEmails,
            onSelectCampaign,
            onAddCustomersToCampaign,
            onBulkEmail,
            setAnswersId,
        },
    };
};