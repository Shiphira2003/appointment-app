"use client";

import { onGetDomainBySlug, onRegisterPortalCustomer } from "@/actions/appointment";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader } from "@/components/loader";
import { useToast } from "@/hooks/use-toast";
import { useRouter, useParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Globe, ArrowRight } from "lucide-react";

export default function BookSlugPage() {
  const params = useParams();
  const slug = params.slug as string;
  const router = useRouter();
  const { toast } = useToast();

  const [domain, setDomain] = useState<{ id: string; name: string; icon: string | null } | null>(null);
  const [loadingDomain, setLoadingDomain] = useState(true);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchDomain = async () => {
      try {
        const found = await onGetDomainBySlug(slug);
        if (found) {
          setDomain(found);
        } else {
          toast({
            title: "Not Found",
            description: "We couldn't find a business matching this URL.",
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingDomain(false);
      }
    };
    if (slug) fetchDomain();
  }, [slug, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    if (!domain) return;

    setSubmitting(true);
    try {
      const customer = await onRegisterPortalCustomer(domain.id, email);
      if (customer) {
        toast({
          title: "Redirecting...",
          description: "Entering booking portal.",
        });
        router.push(`/portal/${domain.id}/appointment/${customer.id}`);
      } else {
        toast({
          title: "Error",
          description: "Unable to start booking, please try again.",
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingDomain) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-slate-900">
        <Loader loading={true}>
          <div />
        </Loader>
      </div>
    );
  }

  if (!domain) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-slate-50 dark:bg-slate-900 p-6 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center">
          <Globe className="text-red-500" size={32} />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Business Not Found</h1>
        <p className="text-slate-500 max-w-sm">
          No business space matches the slug <code className="font-mono bg-slate-200 px-1 py-0.5 rounded text-sm">/book/{slug}</code>.
        </p>
        <Button onClick={() => router.push("/")} variant="outline" className="mt-2">
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-tr from-peach/30 via-cream/20 to-grandis/20 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <Card className="w-full max-w-md border-white/70 bg-white/95 shadow-xl backdrop-blur-sm">
        <CardHeader className="text-center pb-4">
          <div className="flex justify-center mb-3">
            {domain.icon && domain.icon !== "default-icon" ? (
              <Image
                src={`https://ucarecdn.com/${domain.icon}/`}
                alt={domain.name}
                width={64}
                height={64}
                className="rounded-2xl object-cover ring-4 ring-orange-100"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center ring-4 ring-orange-50">
                <Globe size={24} className="text-orange-400" />
              </div>
            )}
          </div>
          <CardTitle className="text-slate-950 text-2xl font-bold">{domain.name}</CardTitle>
          <CardDescription className="text-slate-500">
            Book your next appointment online in just a few clicks.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5 text-left">
              <Label htmlFor="email" className="text-slate-700 font-medium">
                Enter your email address
              </Label>
              <Input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-slate-50 border-slate-200 text-slate-900 focus-visible:ring-orange-400"
              />
            </div>
            <Button type="submit" disabled={submitting} className="w-full bg-slate-950 hover:bg-slate-900 text-white flex items-center justify-center gap-2">
              <Loader loading={submitting}>
                <span>Continue to Booking</span>
                <ArrowRight size={16} />
              </Loader>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
