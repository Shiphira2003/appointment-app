"use client";

import React, { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Eye, Loader2 } from "lucide-react";
import { impersonateUser } from "@/actions/admin";
import { useToast } from "@/hooks/use-toast";

type Props = {
    clerkId: string;
};

export const ImpersonateButton = ({ clerkId }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const { signOut } = useClerk();
    const { toast } = useToast();

    const handleImpersonate = async () => {
        setIsLoading(true);
        const result = await impersonateUser(clerkId);

        if (result.success && result.token) {
            const frontendApi = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.split("-")[2];
            if (!frontendApi) {
                toast({ title: "Configuration Error", description: "Clerk Frontend API not found.", variant: "destructive" });
                setIsLoading(false);
                return;
            }
            const impersonateUrl = `https://clerk.${frontendApi}.dev/v1/impersonation?token=${result.token}`;
            await signOut({ redirectUrl: impersonateUrl });
        } else {
            toast({
                title: "Impersonation Failed",
                description: result.message || "Could not generate impersonation token.",
                variant: "destructive",
            });
            setIsLoading(false);
        }
    };

    return (
        <Button variant="ghost" size="icon" onClick={handleImpersonate} disabled={isLoading} title="Impersonate User">
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
        </Button>
    );
};