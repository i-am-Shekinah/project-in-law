"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import type { z } from "zod";
import { DRESS_CODE_OPTIONS, TIER_LIST } from "@/data/packages";
import { personalProfileUpdateSchema } from "@/lib/validation";
import type { CompanionTier } from "@/types";
import type { PersonalProfile } from "@/types/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast-provider";

type ProfileFormValues = z.infer<typeof personalProfileUpdateSchema>;

export function AccountProfileForm({
  initialProfile,
}: {
  initialProfile: PersonalProfile;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [saving, setSaving] = React.useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(personalProfileUpdateSchema),
    defaultValues: {
      displayName: initialProfile.displayName,
      preferredTier: initialProfile.preferredTier,
      preferredDressCode: initialProfile.preferredDressCode,
    },
  });

  const watchedPreferredTier = useWatch({
    control: form.control,
    name: "preferredTier",
  });

  React.useEffect(() => {
    form.reset({
      displayName: initialProfile.displayName,
      preferredTier: initialProfile.preferredTier,
      preferredDressCode: initialProfile.preferredDressCode,
    });
  }, [initialProfile, form]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const payload = (await res.json().catch(() => ({}))) as {
        error?: string;
        profile?: PersonalProfile;
      };

      if (!res.ok || !payload.profile) {
        throw new Error(payload.error ?? "Unable to save profile preferences.");
      }

      toast({
        title: "Profile saved",
        description: `Preferences updated for ${payload.profile.displayName}.`,
        variant: "success",
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Unable to save profile",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="account-displayName">Display Name</Label>
        <Input
          id="account-displayName"
          {...form.register("displayName")}
          placeholder="Your preferred display name"
        />
        {form.formState.errors.displayName ? (
          <p className="text-xs text-burgundy">
            {form.formState.errors.displayName.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="account-preferredTier">Preferred Companion Tier</Label>
        <select
          id="account-preferredTier"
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
        <Label htmlFor="account-preferredDressCode">Preferred Dress Code</Label>
        <select
          id="account-preferredDressCode"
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

      <Button type="submit" variant="default" disabled={saving}>
        <Save className="h-4 w-4" aria-hidden="true" />
        <span>{saving ? "Saving..." : "Save Preferences"}</span>
      </Button>
    </form>
  );
}
