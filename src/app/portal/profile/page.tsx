"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw, Save } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { DRESS_CODE_OPTIONS, TIER_LIST } from "@/data/packages";
import { useHydrated } from "@/hooks/use-hydrated";
import { customerProfileSchema } from "@/lib/validation";
import { useAppStore } from "@/store/app-store";
import type { CompanionTier, DressCode } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast-provider";

type ProfileFormValues = z.infer<typeof customerProfileSchema>;

export default function PortalProfilePage() {
  const hydrated = useHydrated();
  const { toast } = useToast();

  const customer = useAppStore((s) => s.customer);
  const updateCustomerProfile = useAppStore((s) => s.updateCustomerProfile);
  const resetDemoData = useAppStore((s) => s.resetDemoData);

  const [resetOpen, setResetOpen] = React.useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(customerProfileSchema),
    defaultValues: {
      displayName: customer.displayName,
      preferredTier: customer.preferences.preferredTier,
      preferredDressCode: customer.preferences.preferredDressCode,
    },
  });

  const watchedPreferredTier = useWatch({
    control: form.control,
    name: "preferredTier",
  });

  React.useEffect(() => {
    if (!hydrated) return;
    form.reset({
      displayName: customer.displayName,
      preferredTier: customer.preferences.preferredTier,
      preferredDressCode: customer.preferences.preferredDressCode,
    });
  }, [hydrated, customer, form]);

  if (!hydrated) {
    return <div className="h-96 animate-pulse rounded-xl bg-neutral-soft" />;
  }

  const onSubmit = (values: ProfileFormValues) => {
    updateCustomerProfile({
      displayName: values.displayName,
      preferredTier: values.preferredTier,
      preferredDressCode: values.preferredDressCode as DressCode,
    });
    toast({
      title: "Preferences saved locally",
      description: `Profile updated for ${values.displayName}.`,
      variant: "success",
    });
  };

  return (
    <div className="max-w-3xl space-y-8">
      <div>
        <Badge variant="gold">Demo Customer Preferences</Badge>
        <h1 className="mt-2 font-serif text-3xl font-bold text-emerald-deep">
          Profile & Demo Controls
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Customise your fictional client persona or reset the simulated portal back to its initial seed state.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Customer Preferences</CardTitle>
          <CardDescription>
            Changes persist only in your browser&apos;s localStorage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="displayName">Display Name</Label>
              <Input
                id="displayName"
                {...form.register("displayName")}
                placeholder="e.g., Princess of Ibadan"
              />
              {form.formState.errors.displayName ? (
                <p className="text-xs text-burgundy">
                  {form.formState.errors.displayName.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredTier">Preferred Companion Tier</Label>
              <select
                id="preferredTier"
                value={watchedPreferredTier ?? ""}
                onChange={(e) => {
                  const val = e.target.value;
                  form.setValue(
                    "preferredTier",
                    val === "" ? null : (val as CompanionTier),
                    { shouldDirty: true }
                  );
                }}
                className="h-10 w-full rounded-md border border-beige-muted bg-white px-3 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                <option value="">No specific preference</option>
                {TIER_LIST.map((tier) => (
                  <option key={tier.id} value={tier.id}>
                    {tier.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredDressCode">Preferred Dress Code</Label>
              <select
                id="preferredDressCode"
                {...form.register("preferredDressCode")}
                className="h-10 w-full rounded-md border border-beige-muted bg-white px-3 text-sm text-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
              >
                {DRESS_CODE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.value}
                  </option>
                ))}
              </select>
            </div>

            <Button type="submit" variant="default">
              <Save className="h-4 w-4" aria-hidden="true" />
              <span>Save Preferences</span>
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-burgundy/30">
        <CardHeader>
          <CardTitle className="text-burgundy">Reset Demo Data</CardTitle>
          <CardDescription>
            Restore &ldquo;Princess of Ibadan&rdquo;, initial sample bookings, default preferences, and notifications, and clear any unfinished booking draft.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="burgundy"
            onClick={() => setResetOpen(true)}
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Reset Demo Data</span>
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={resetOpen}
        onOpenChange={setResetOpen}
        title="Reset All Demo Data?"
        description="This restores the initial Princess of Ibadan profile, seeded bookings, sample notifications, and default preferences, and clears any incomplete booking draft."
        confirmLabel="Yes, Reset Demo Data"
        cancelLabel="Keep Current Data"
        onConfirm={() => {
          resetDemoData();
          toast({
            title: "Demo data restored",
            description: "Welcome back to the initial Christmas 2026 demo state.",
          });
        }}
      />
    </div>
  );
}
