import React from "react";
import { FieldErrors, FieldValues, UseFormRegister } from "react-hook-form";
import Modal from "../modal";
import { Card } from "../ui/card";
import { Loader } from "../loader";
import { Plus } from "lucide-react";
import FormGenerator from "../forms/form-generator";
import { Button } from "../ui/button";

type CreateCampaignModalProps = {
    onCreateCampaign: (e: React.FormEvent<HTMLFormElement>) => void;
    register: UseFormRegister<FieldValues>;
    errors: FieldErrors<FieldValues>;
    loading: boolean;
};

/**
 * A modal component for creating a new email marketing campaign.
 */
export const CreateCampaignModal = ({
    onCreateCampaign,
    register,
    errors,
    loading,
}: CreateCampaignModalProps) => {
    return (
        <Modal
            title="Create a new campaign"
            description="Add your customers and create a marketing campaign"
            trigger={
                <Card className="flex gap-2 items-center px-3 cursor-pointer text-sm">
                    <Loader loading={false}>
                        <Plus /> Create Campaign
                    </Loader>
                </Card>
            }
        >
            <form className="flex flex-col gap-4" onSubmit={onCreateCampaign}>
                <FormGenerator
                    name="name"
                    register={register}
                    errors={errors}
                    inputType="input"
                    placeholder="your campaign name"
                    type="text"
                />
                <Button className="w-full" disabled={loading} type="submit">
                    <Loader loading={loading}>Create Campaign</Loader>
                </Button>
            </form>
        </Modal>
    );
};