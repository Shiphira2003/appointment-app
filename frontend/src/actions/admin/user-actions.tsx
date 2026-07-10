"use client";

import React, { useState } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { MoreVertical, Shield, ShieldOff, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { promoteToAdmin, demoteFromAdmin, deleteUser } from "@/actions/admin";
import { useRouter } from "next/navigation";

type Props = {
    clerkId: string;
    currentType: "owner" | "ADMIN";
};

const AdminUserActions = ({ clerkId, currentType }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
    const { toast } = useToast();
    const router = useRouter();

    const handleAction = async (action: "promote" | "demote" | "delete") => {
        setIsLoading(true);
        let result;
        if (action === "promote") {
            result = await promoteToAdmin(clerkId);
        } else if (action === "demote") {
            result = await demoteFromAdmin(clerkId);
        } else {
            result = await deleteUser(clerkId);
        }

        if (result.status === 200) {
            toast({ title: "Success", description: result.message });
            router.refresh(); // Refresh the page to show updated user list/status
        } else {
            toast({ title: "Error", description: result.message, variant: "destructive" });
        }
        setIsLoading(false);
        setIsDeleteDialogOpen(false); // Close dialog on completion
    };

    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreVertical className="h-4 w-4" />}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    {currentType === "owner" ? (
                        <DropdownMenuItem onClick={() => handleAction("promote")}>
                            <Shield className="mr-2 h-4 w-4" />
                            <span>Promote to Admin</span>
                        </DropdownMenuItem>
                    ) : (
                        <DropdownMenuItem onClick={() => handleAction("demote")}>
                            <ShieldOff className="mr-2 h-4 w-4" />
                            <span>Demote to Owner</span>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem className="text-red-600" onClick={() => setIsDeleteDialogOpen(true)}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        <span>Delete User</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the user and all of their associated data from Clerk and your database.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={() => handleAction("delete")}
                        >
                            Yes, delete user
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default AdminUserActions;