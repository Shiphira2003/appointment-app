"use client";

import React, { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Download, Image as ImageIcon, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { QRCodeSVG } from "qrcode.react";

type PosterGeneratorProps = {
    domainName: string;
    domainId: string; // Used for QR code generation or other identifiers
};

/**
 * A client-side component to generate a promotional poster for a business domain.
 * It creates a poster using HTML/CSS and converts it to a downloadable PNG.
 */
export const PosterGenerator = ({ domainName, domainId }: PosterGeneratorProps) => {
    const posterRef = useRef<HTMLDivElement>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [bookingUrl, setBookingUrl] = useState("");
    const { toast } = useToast();

    // We construct the URL on the client-side to ensure window.location.origin is available.
    useEffect(() => {
        // This assumes your public booking page is at a route like `/book/[domainId]`
        // Adjust the path if your routing is different.
        const url = `${window.location.origin}/book/${domainId}`;
        setBookingUrl(url);
    }, [domainId]);

    const handleDownload = async () => {
        if (!posterRef.current) return;

        setIsLoading(true);
        try {
            const dataUrl = await toPng(posterRef.current, {
                cacheBust: true,
                quality: 1.0,
                pixelRatio: 2, // Increase for higher resolution
            });

            const link = document.createElement("a");
            link.download = `${domainName.toLowerCase().replace(/\s+/g, "-")}-poster.png`;
            link.href = dataUrl;
            link.click();

            toast({
                title: "Download Started",
                description: "Your poster is being downloaded.",
            });
        } catch (error) {
            console.error("Failed to generate poster:", error);
            toast({
                title: "Error",
                description: "Could not generate the poster. Please try again.",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ImageIcon className="text-orange-500" />
                    Promotional Poster Generator
                </CardTitle>
                <CardDescription>
                    Download a simple promotional poster to share with your customers.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-6">
                {/* Poster Preview */}
                <div
                    ref={posterRef}
                    className="w-[350px] h-[500px] bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 flex flex-col justify-between shadow-lg border-4 border-slate-700"
                >
                    <div className="text-center">
                        <p className="text-sm font-bold uppercase tracking-widest text-orange-400">
                            Book With Us
                        </p>
                        <h2 className="text-4xl font-black mt-2 leading-tight">
                            {domainName}
                        </h2>
                    </div>
                    <div className="text-center">
                        {bookingUrl ? (
                            <div className="bg-white p-2 rounded-lg inline-block">
                                <QRCodeSVG
                                    value={bookingUrl}
                                    size={128}
                                    bgColor={"#ffffff"}
                                    fgColor={"#1e293b"} // slate-800
                                    level={"L"}
                                />
                            </div>
                        ) : (
                            <div className="w-36 h-36 bg-white/90 mx-auto rounded-lg flex items-center justify-center">
                                <Loader2 className="animate-spin text-slate-400" />
                            </div>
                        )}
                        <p className="text-xs text-slate-400 mt-3">
                            Scan the code to book your next appointment online!
                        </p>
                    </div>
                </div>

                <Button
                    onClick={handleDownload}
                    disabled={isLoading}
                    className="w-full max-w-sm"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Generating...
                        </>
                    ) : (
                        <>
                            <Download className="mr-2 h-4 w-4" />
                            Download Poster (PNG)
                        </>
                    )}
                </Button>
            </CardContent>
        </Card>
    );
};