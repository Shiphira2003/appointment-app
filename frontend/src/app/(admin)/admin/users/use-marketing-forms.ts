import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import {
    EmailMarketingBodySchema,
    EmailMarketingSchema,
} from "@/schemas/marketing.schema";
import { onCreateMarketingCampaign, onSaveEmailTemplate } from "@/actions/mail";
import { useToast } from "../use-toast";

/**
 * Manages all form logic for the email marketing page, including
 * campaign creation and email template editing.
 */
export const useEmailMarketingForms = () => {
    const [campaignCreateLoading, setCampaignCreateLoading] = useState(false);
    const [templateSaveLoading, setTemplateSaveLoading] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    // Form for creating a new campaign
    const {
        register: registerCampaign,
        handleSubmit: handleCampaignSubmit,
        formState: { errors: campaignErrors },
        reset: resetCampaignForm,
    } = useForm({
        resolver: zodResolver(EmailMarketingSchema),
    });

    // Form for editing an email template
    const {
        register: registerEmail,
        handleSubmit: handleEmailSubmit,
        formState: { errors: emailErrors },
        setValue: setEmailValue,
    } = useForm({
        resolver: zodResolver(EmailMarketingBodySchema),
    });

    const onCreateCampaign = handleCampaignSubmit(async (values) => {
        setCampaignCreateLoading(true);
        const campaign = await onCreateMarketingCampaign(values.name);
        if (campaign) {
            resetCampaignForm();
            toast({ title: "Success", description: campaign.message });
            router.refresh();
        }
        setCampaignCreateLoading(false);
    });

    const onSaveEmailTemplate = async (campaignId: string) => {
        await handleEmailSubmit(async (values) => {
            setTemplateSaveLoading(true);
            const template = JSON.stringify(values.description);
            const emailTemplate = await onSaveEmailTemplate(template, campaignId);
            if (emailTemplate) {
                toast({ title: "Success", description: emailTemplate.message });
            }
            setTemplateSaveLoading(false);
        })();
    };

    return {
        forms: {
            campaign: { register: registerCampaign, errors: campaignErrors, loading: campaignCreateLoading, onSubmit: onCreateCampaign },
            email: { register: registerEmail, errors: emailErrors, setValue: setEmailValue, loading: templateSaveLoading, onSubmit: onSaveEmailTemplate },
        },
    };
};