import React from "react";
import {
    FieldErrors,
    FieldValues,
    UseFormRegister,
    UseFormSetValue,
} from "react-hook-form";
import Modal from "../modal";
import { Button } from "../ui/button";
import { Pencil } from "lucide-react";
import { EditEmail } from "./edit-email";

type EditEmailModalProps = {
    register: UseFormRegister<FieldValues>;
    errors: FieldErrors<FieldValues>;
    setDefault: UseFormSetValue<FieldValues>;
    id: string;
    onCreate: () => void;
};

/**
 * A modal component for editing the email template of a campaign.
 */
export const EditEmailModal = ({
    register,
    errors,
    setDefault,
    id,
    onCreate,
}: EditEmailModalProps) => {
    return (
        <Modal
            title="Edit Email"
            description="This email will be sent to campaign members"
            trigger={
                <Button variant="outline" className="rounded-lg gap-2">
                    <Pencil size={16} />
                    Edit Email
                </Button>
            }
        >
            <EditEmail
                register={register}
                errors={errors}
                setDefault={setDefault}
                id={id}
                onCreate={onCreate}
            />
        </Modal>
    );
};