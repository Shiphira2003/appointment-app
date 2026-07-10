"use client";

import ReactRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
    Calendar, CheckCircle2, Loader2, XCo 
import { useToast } from "@/hooks/use-toast";

type Props = {
    domainId: string;
    isConnected: boolean; // This would be passed from the parent settings page
};

/**
 * A component for managing the Google Calendar integration connection.
 */
export const GoogleCalendarConnection = ({ domainId, isConnected }: Props) => {
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { toast } = useToast();
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL || "http://localhost:5050";

    const handleConnect = () => {
        setIsLoading(true);
        // Redirect the user to our backend endpoint to start the OAuth flow
        window.location.href = `${backendUrl}/api/google-calendar/auth?domainId=${domainId}`;
    };

    const handleDisconnect = async () => {
        setIsLoading(true);
        const result = await onDisconnectG
            (title: "Success",
                description: result.message,
            });
    router.refresh();
} else {
    toast({ title: "Error", description: result.message, variant: "destructive" });
        }
setIsLoading(false);
    };

return (
    <Card>
        <CardHeader>
            <CardTitle className="flex items-center gap-2">
                <Calendar />
                Google Calendar Sync
            </CardTitle>
            <CardDescription>
                Automatically sync new appointments to your Google Calendar to avoid scheduling conflicts.
            </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between rounded-lg bg-slate-50 p-4">
            <div className="flex items-center gap-2">
                {isConnected ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                ) : (
                    <XCircle className="h-5 w-5 text-slate-400" />
                )}
                <p className="font-medium text-slate-700">
                    {isConnected ? "Calendar Connected" : "Not Connected"}
                </p>
            </div>
            <Button
                onClick={isConnected ? handleDisconnect : handleConnect}
                variant={isConnected ? "destructive" : "default"}
                disabled={is
                    < Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : null}
            {isLoading ? (isConnected ? "Disconnecting..." : "Connecting...") : (isConnected ? "Disconnect" : "Connect")}
        </Button>
    </CardContent>
        </Card >
    );
};