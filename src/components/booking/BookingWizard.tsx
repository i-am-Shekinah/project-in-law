"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Crown,
  Lock,
  LogIn,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { ADD_ONS } from "@/data/addons";
import { COMPANIONS, getCompanionById } from "@/data/companions";
import {
  DRESS_CODE_OPTIONS,
  DURATION_OPTIONS,
  INTERACTION_PREFERENCES,
  OCCASION_OPTIONS,
  TIER_MAP,
  VENUE_OPTIONS,
} from "@/data/packages";
import { useHydrated } from "@/hooks/use-hydrated";
import { CHRISTMAS_2026_DATE } from "@/lib/constants";
import {
  formatBookingDate,
  formatDuration,
  formatNGN,
  formatTimeWAT,
  getTodayLagosDateString,
} from "@/lib/formatters";
import { calculateBookingPricing } from "@/lib/pricing";
import {
  companionSelectionSchema,
  experienceCustomisationSchema,
  occasionSelectionSchema,
  scheduleSelectionSchema,
} from "@/lib/validation";
import { useAppStore } from "@/store/app-store";
import type {
  BookingDraft,
  DressCode,
  InteractionPreference,
  Occasion,
  VenuePreference,
} from "@/types";
import type { PersonalBooking } from "@/types/account";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast-provider";
import { CompanionPortrait } from "@/components/companions/CompanionCard";
import { BookingProgress } from "@/components/booking/BookingProgress";
import { BookingSummary } from "@/components/booking/BookingSummary";

export function BookingWizard({
  preselectedSlug,
}: {
  preselectedSlug?: string;
}) {
  const router = useRouter();
  const { isLoaded: isAuthLoaded, isSignedIn } = useAuth();
  const hydrated = useHydrated();
  const { toast } = useToast();

  const draft = useAppStore((s) => s.draft);
  const updateDraft = useAppStore((s) => s.updateDraft);
  const setDraftStep = useAppStore((s) => s.setDraftStep);
  const abandonDraft = useAppStore((s) => s.abandonDraft);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [notes, setNotes] = React.useState("");
  const [stepError, setStepError] = React.useState<string | null>(null);
  const [abandonDialogOpen, setAbandonDialogOpen] = React.useState(false);
  const appliedSlugRef = React.useRef<string | null>(null);
  const syncedServerDraftRef = React.useRef(false);
  const idempotencyKeyRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    idempotencyKeyRef.current = null;
  }, [draft, notes]);

  React.useEffect(() => {
    if (!hydrated || !preselectedSlug) return;
    if (appliedSlugRef.current === preselectedSlug) return;

    const match = COMPANIONS.find((c) => c.slug === preselectedSlug);
    if (match) {
      appliedSlugRef.current = preselectedSlug;
      updateDraft({
        companionId: match.id,
        currentStep: 2,
      });
    }
  }, [hydrated, preselectedSlug, updateDraft]);

  // Restore server-persisted draft across devices when signed in and local draft is empty
  React.useEffect(() => {
    if (!hydrated || !isAuthLoaded || !isSignedIn || syncedServerDraftRef.current) {
      return;
    }
    syncedServerDraftRef.current = true;

    const localHasProgress =
      Boolean(draft.companionId) || draft.currentStep > 1 || Boolean(preselectedSlug);
    if (localHasProgress) {
      return;
    }

    let cancelled = false;
    fetch("/api/account/draft")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { draft?: { payload?: BookingDraft } | null } | null) => {
        if (cancelled || !data?.draft?.payload) return;
        updateDraft(data.draft.payload);
      })
      .catch(() => {
        // Non-fatal: local wizard draft remains usable
      });

    return () => {
      cancelled = true;
    };
  }, [
    hydrated,
    isAuthLoaded,
    isSignedIn,
    draft.companionId,
    draft.currentStep,
    preselectedSlug,
    updateDraft,
  ]);

  // Debounced sync of active wizard draft to Neon for signed-in users
  React.useEffect(() => {
    if (!hydrated || !isAuthLoaded || !isSignedIn || isSubmitting) return;
    if (!draft.companionId && draft.currentStep === 1) return;

    const timer = window.setTimeout(() => {
      fetch("/api/account/draft", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      }).catch(() => {
        // Non-fatal background draft sync
      });
    }, 600);

    return () => window.clearTimeout(timer);
  }, [hydrated, isAuthLoaded, isSignedIn, isSubmitting, draft]);

  const maxReachableStep = React.useMemo(() => {
    if (!draft.companionId) return 1;
    if (!draft.occasion || !draft.venuePreference) return Math.max(2, draft.currentStep);
    if (!draft.date || !draft.startTime) return Math.max(3, draft.currentStep);
    return 5;
  }, [draft]);

  const selectedCompanion = draft.companionId
    ? getCompanionById(draft.companionId)
    : undefined;

  const pricing = calculateBookingPricing(
    selectedCompanion?.hourlyRate ?? 0,
    draft.durationHours,
    draft.addOnIds,
    ADD_ONS
  );

  if (!hydrated) {
    return (
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="h-20 animate-pulse rounded-xl bg-neutral-soft" />
          <div className="h-96 animate-pulse rounded-xl bg-neutral-soft" />
        </div>
        <div className="h-80 animate-pulse rounded-xl bg-neutral-soft lg:col-span-4" />
      </div>
    );
  }

  const handleNext = () => {
    setStepError(null);

    if (draft.currentStep === 1) {
      const result = companionSelectionSchema.safeParse({
        companionId: draft.companionId,
      });
      if (!result.success) {
        setStepError(result.error.issues[0]?.message ?? "Select a gentleman.");
        return;
      }
      setDraftStep(2);
      return;
    }

    if (draft.currentStep === 2) {
      const result = occasionSelectionSchema.safeParse({
        occasion: draft.occasion,
        venuePreference: draft.venuePreference,
      });
      if (!result.success) {
        setStepError(
          result.error.issues[0]?.message ??
            "Select both an occasion and a fictional venue preference."
        );
        return;
      }
      setDraftStep(3);
      return;
    }

    if (draft.currentStep === 3) {
      const result = scheduleSelectionSchema.safeParse({
        date: draft.date,
        startTime: draft.startTime,
        durationHours: draft.durationHours,
      });
      if (!result.success) {
        setStepError(result.error.issues[0]?.message ?? "Check your schedule details.");
        return;
      }
      setDraftStep(4);
      return;
    }

    if (draft.currentStep === 4) {
      const result = experienceCustomisationSchema.safeParse({
        addOnIds: draft.addOnIds,
        dressCode: draft.dressCode,
        interactionPreferences: draft.interactionPreferences,
      });
      if (!result.success) {
        setStepError(
          result.error.issues[0]?.message ?? "Check your customisation options."
        );
        return;
      }
      setDraftStep(5);
    }
  };

  const handleBack = () => {
    setStepError(null);
    setDraftStep(draft.currentStep - 1);
  };

  const validateAllStages = (): boolean => {
    const s1 = companionSelectionSchema.safeParse({ companionId: draft.companionId });
    const s2 = occasionSelectionSchema.safeParse({
      occasion: draft.occasion,
      venuePreference: draft.venuePreference,
    });
    const s3 = scheduleSelectionSchema.safeParse({
      date: draft.date,
      startTime: draft.startTime,
      durationHours: draft.durationHours,
    });
    const s4 = experienceCustomisationSchema.safeParse({
      addOnIds: draft.addOnIds,
      dressCode: draft.dressCode,
      interactionPreferences: draft.interactionPreferences,
    });

    if (!s1.success || !s2.success || !s3.success || !s4.success) {
      const firstError =
        (!s1.success && s1.error.issues[0]?.message) ||
        (!s2.success && s2.error.issues[0]?.message) ||
        (!s3.success && s3.error.issues[0]?.message) ||
        (!s4.success && s4.error.issues[0]?.message) ||
        "Please complete all required booking steps.";
      setStepError(firstError);
      return false;
    }
    return true;
  };

  const handleAuthRedirect = (targetPath: "/sign-in" | "/sign-up") => {
    setStepError(null);
    if (!validateAllStages()) return;
    router.push(`${targetPath}?redirect_url=${encodeURIComponent("/book")}`);
  };

  const handleConfirm = async () => {
    setStepError(null);
    if (!validateAllStages()) return;

    if (!isSignedIn) {
      setStepError("Please sign in or create an account to confirm your booking.");
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `bk-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    try {
      const response = await fetch("/api/account/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          companionId: draft.companionId,
          occasion: draft.occasion,
          venuePreference: draft.venuePreference,
          date: draft.date,
          startTime: draft.startTime,
          durationHours: draft.durationHours,
          addOnIds: draft.addOnIds,
          dressCode: draft.dressCode,
          interactionPreferences: draft.interactionPreferences,
          notes: notes.trim() || undefined,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        booking?: PersonalBooking;
      };

      if (!response.ok || !payload.booking) {
        const message =
          payload.error ?? "Unable to complete booking right now. Please try again.";
        setStepError(message);
        toast({
          title: "Booking could not be saved",
          description: message,
          variant: "destructive",
        });
        return;
      }

      idempotencyKeyRef.current = null;
      abandonDraft();
      setNotes("");

      toast({
        title: "Christmas Happiness Secured (Simulated)",
        description: `Reference ${payload.booking.bookingReference} saved to your personal account.`,
        variant: "success",
      });

      router.push(`/account/bookings/${payload.booking.id}`);
    } catch {
      const message =
        "Unable to reach the concierge server right now. Your draft has been preserved.";
      setStepError(message);
      toast({
        title: "Connection issue",
        description: message,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleAddOn = (addOnId: string) => {
    const exists = draft.addOnIds.includes(addOnId);
    const next = exists
      ? draft.addOnIds.filter((id) => id !== addOnId)
      : [...draft.addOnIds, addOnId];
    updateDraft({ addOnIds: next });
  };

  const toggleInteractionPref = (pref: InteractionPreference) => {
    const exists = draft.interactionPreferences.includes(pref);
    const next = exists
      ? draft.interactionPreferences.filter((item) => item !== pref)
      : [...draft.interactionPreferences, pref];
    updateDraft({ interactionPreferences: next });
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-8">
          <BookingProgress
            currentStep={draft.currentStep}
            maxReachableStep={maxReachableStep}
            onStepSelect={(step) => {
              setStepError(null);
              setDraftStep(step);
            }}
          />

          {stepError ? (
            <div
              role="alert"
              className="rounded-lg border border-burgundy/40 bg-burgundy/10 px-4 py-3 text-sm font-medium text-burgundy"
            >
              {stepError}
            </div>
          ) : null}

          <div className="rounded-xl border border-beige-muted bg-white p-6 shadow-xs sm:p-8">
            {/* Stage 1: Companion Selection */}
            {draft.currentStep === 1 ? (
              <div className="space-y-6">
                <div>
                  <Badge variant="gold">Stage 1 of 5</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-deep">
                    Select Your Christmas Gentleman
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Choose any of our twelve fictional companions. You can switch at any time before confirmation.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {COMPANIONS.map((companion) => {
                    const isSelected = draft.companionId === companion.id;
                    const tierMeta = TIER_MAP[companion.tier];
                    const isCeo = companion.tier === "ceo";

                    return (
                      <div
                        key={companion.id}
                        className={cn(
                          "flex flex-col justify-between rounded-lg border p-4 transition-all",
                          isSelected
                            ? "border-emerald-deep bg-ivory/70 ring-2 ring-champagne"
                            : "border-beige-muted bg-white hover:border-champagne"
                        )}
                      >
                        <div className="flex gap-3.5">
                          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-neutral-soft">
                            <CompanionPortrait
                              src={companion.image}
                              name={companion.name}
                              tier={companion.tier}
                            />
                          </div>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <h3 className="font-serif text-lg font-semibold text-emerald-deep">
                                {companion.name}
                              </h3>
                              {isCeo ? (
                                <Crown
                                  className="h-4 w-4 shrink-0 text-champagne"
                                  aria-hidden="true"
                                />
                              ) : null}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {companion.occupation} • {tierMeta.shortName}
                            </p>
                            <p className="text-sm font-semibold tabular-nums text-emerald-deep">
                              {formatNGN(companion.hourlyRate)}/hour
                            </p>
                          </div>
                        </div>

                        <p className="mt-3 text-xs italic text-charcoal/80">
                          “{companion.tagline}”
                        </p>

                        <div className="mt-4 flex items-center justify-between gap-2 pt-3 border-t border-neutral-soft">
                          <Link
                            href={`/companions/${companion.slug}`}
                            className="text-xs font-medium text-emerald-deep hover:underline"
                          >
                            View Profile
                          </Link>
                          <Button
                            type="button"
                            size="sm"
                            variant={isSelected ? "gold" : "outline"}
                            onClick={() => {
                              setStepError(null);
                              updateDraft({ companionId: companion.id });
                            }}
                          >
                            {isSelected ? (
                              <>
                                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Selected</span>
                              </>
                            ) : (
                              <span>Select {companion.name}</span>
                            )}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}

            {/* Stage 2: Occasion Selection */}
            {draft.currentStep === 2 ? (
              <div className="space-y-8">
                <div>
                  <Badge variant="gold">Stage 2 of 5</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-deep">
                    Occasion & Fictional Venue
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tell us which festive gathering needs upgrading. We never collect real residential addresses.
                  </p>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Select Occasion</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {OCCASION_OPTIONS.map((item) => {
                      const active = draft.occasion === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setStepError(null);
                            updateDraft({ occasion: item.id as Occasion });
                          }}
                          className={cn(
                            "rounded-lg border p-4 text-left transition-all cursor-pointer",
                            active
                              ? "border-emerald-deep bg-ivory ring-2 ring-champagne"
                              : "border-beige-muted bg-white hover:border-champagne"
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-serif text-base font-semibold text-emerald-deep">
                              {item.label}
                            </span>
                            {active ? (
                              <Check className="h-4 w-4 text-emerald-deep" aria-hidden="true" />
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Fictional Venue Preference</Label>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {VENUE_OPTIONS.map((venue) => {
                      const active = draft.venuePreference === venue.id;
                      return (
                        <button
                          key={venue.id}
                          type="button"
                          onClick={() => {
                            setStepError(null);
                            updateDraft({
                              venuePreference: venue.id as VenuePreference,
                            });
                          }}
                          className={cn(
                            "rounded-lg border p-3.5 text-left transition-all cursor-pointer",
                            active
                              ? "border-emerald-deep bg-ivory ring-2 ring-champagne"
                              : "border-beige-muted bg-white hover:border-champagne"
                          )}
                        >
                          <p className="text-sm font-semibold text-emerald-deep">
                            {venue.label}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {venue.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Stage 3: Schedule */}
            {draft.currentStep === 3 ? (
              <div className="space-y-7">
                <div>
                  <Badge variant="gold">Stage 3 of 5</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-deep">
                    Schedule & Duration (Africa/Lagos)
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    All dates and arrival times use West Africa Time (WAT). Past dates cannot be booked.
                  </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="booking-date">Booking Date</Label>
                    <Input
                      id="booking-date"
                      type="date"
                      min={getTodayLagosDateString()}
                      value={draft.date}
                      onChange={(e) => {
                        setStepError(null);
                        updateDraft({ date: e.target.value });
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setStepError(null);
                        updateDraft({ date: CHRISTMAS_2026_DATE });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-deep hover:underline cursor-pointer"
                    >
                      <Calendar className="h-3.5 w-3.5 text-champagne" aria-hidden="true" />
                      <span>Use Christmas Day (25 Dec 2026)</span>
                    </button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="booking-time">Start Time (WAT)</Label>
                    <Input
                      id="booking-time"
                      type="time"
                      value={draft.startTime}
                      onChange={(e) => {
                        setStepError(null);
                        updateDraft({ startTime: e.target.value });
                      }}
                    />
                    <p className="text-xs text-muted-foreground">
                      Nigerian party timing applies strictly in spirit only.
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Duration Package</Label>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {DURATION_OPTIONS.map((hours) => {
                      const active = draft.durationHours === hours;
                      const previewCost =
                        (selectedCompanion?.hourlyRate ?? 0) * hours;
                      return (
                        <button
                          key={hours}
                          type="button"
                          onClick={() => {
                            setStepError(null);
                            updateDraft({ durationHours: hours });
                          }}
                          className={cn(
                            "rounded-lg border p-3 text-center transition-all cursor-pointer",
                            active
                              ? "border-emerald-deep bg-emerald-deep text-ivory ring-2 ring-champagne"
                              : "border-beige-muted bg-white hover:border-champagne"
                          )}
                        >
                          <p className="font-serif text-lg font-bold">
                            {formatDuration(hours)}
                          </p>
                          {selectedCompanion ? (
                            <p
                              className={cn(
                                "mt-1 text-[11px] tabular-nums",
                                active ? "text-champagne" : "text-muted-foreground"
                              )}
                            >
                              {formatNGN(previewCost)}
                            </p>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Stage 4: Experience Customisation */}
            {draft.currentStep === 4 ? (
              <div className="space-y-8">
                <div>
                  <Badge variant="gold">Stage 4 of 5</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-deep">
                    Experience Customisation
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Configure satirical add-ons, dress code, and living-room conduct directives.
                  </p>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Optional Festive Add-ons</Label>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {ADD_ONS.map((addon) => {
                      const checked = draft.addOnIds.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          onClick={() => toggleAddOn(addon.id)}
                          aria-pressed={checked}
                          className={cn(
                            "flex flex-col justify-between rounded-lg border p-4 text-left transition-all cursor-pointer",
                            checked
                              ? "border-emerald-deep bg-ivory ring-2 ring-champagne"
                              : "border-beige-muted bg-white hover:border-champagne"
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-serif text-base font-semibold text-emerald-deep">
                              {addon.name}
                            </span>
                            <span className="shrink-0 font-semibold tabular-nums text-xs text-emerald-deep bg-champagne/20 px-2 py-0.5 rounded-full">
                              +{formatNGN(addon.price)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                            {addon.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">Gentleman&apos;s Dress Code</Label>
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {DRESS_CODE_OPTIONS.map((option) => {
                      const active = draft.dressCode === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() =>
                            updateDraft({ dressCode: option.value as DressCode })
                          }
                          className={cn(
                            "rounded-lg border p-3.5 text-left transition-all cursor-pointer",
                            active
                              ? "border-emerald-deep bg-ivory ring-2 ring-champagne"
                              : "border-beige-muted bg-white hover:border-champagne"
                          )}
                        >
                          <p className="text-sm font-semibold text-emerald-deep">
                            {option.value}
                          </p>
                          <p className="mt-1 text-xs text-muted-foreground">
                            {option.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3">
                  <Label className="text-base">
                    Interaction Preferences (Select at least one)
                  </Label>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {INTERACTION_PREFERENCES.map((pref) => {
                      const checked = draft.interactionPreferences.includes(pref);
                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => toggleInteractionPref(pref)}
                          aria-pressed={checked}
                          className={cn(
                            "flex items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition-all cursor-pointer",
                            checked
                              ? "border-emerald-deep bg-emerald-deep text-ivory"
                              : "border-beige-muted bg-white text-charcoal hover:border-champagne"
                          )}
                        >
                          <span
                            className={cn(
                              "flex h-4 w-4 shrink-0 items-center justify-center rounded border",
                              checked
                                ? "border-champagne bg-champagne text-emerald-deep"
                                : "border-beige-muted"
                            )}
                          >
                            {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                          </span>
                          <span>{pref}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {/* Stage 5: Review and Confirmation */}
            {draft.currentStep === 5 ? (
              <div className="space-y-6">
                <div>
                  <Badge variant="gold">Stage 5 of 5</Badge>
                  <h2 className="mt-2 font-serif text-2xl font-bold text-emerald-deep">
                    Review & Confirm Your Simulated Booking
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Inspect every detail below before generating your official fictional confirmation and souvenir receipt.
                  </p>
                </div>

                <div className="rounded-xl border border-champagne/50 bg-ivory/80 p-5 space-y-4 text-sm">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Gentleman</p>
                      <p className="font-serif text-lg font-semibold text-emerald-deep">
                        {selectedCompanion?.name} — {selectedCompanion?.occupation}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {selectedCompanion
                          ? TIER_MAP[selectedCompanion.tier].name
                          : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Occasion & Venue</p>
                      <p className="font-medium text-charcoal">
                        {OCCASION_OPTIONS.find((o) => o.id === draft.occasion)
                          ?.label ?? draft.occasion}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {VENUE_OPTIONS.find((v) => v.id === draft.venuePreference)
                          ?.label ?? draft.venuePreference}
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 border-t border-beige-muted pt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Schedule (Africa/Lagos)</p>
                      <p className="font-medium text-charcoal">
                        {formatBookingDate(draft.date)} at{" "}
                        {formatTimeWAT(draft.startTime)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Duration: {formatDuration(draft.durationHours)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Dress Code</p>
                      <p className="font-medium text-charcoal">{draft.dressCode}</p>
                    </div>
                  </div>

                  <div className="border-t border-beige-muted pt-4 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Interaction Directives
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {draft.interactionPreferences.map((pref) => (
                        <span
                          key={pref}
                          className="rounded border border-beige-muted bg-white px-2.5 py-1 text-xs"
                        >
                          {pref}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-beige-muted pt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span>
                        Service Subtotal ({formatNGN(pricing.hourlyRate)} ×{" "}
                        {pricing.durationHours}h)
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatNGN(pricing.serviceSubtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span>Add-ons Subtotal ({draft.addOnIds.length} selected)</span>
                      <span className="font-medium tabular-nums">
                        {formatNGN(pricing.addOnSubtotal)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 text-base font-bold text-emerald-deep">
                      <span className="font-serif">Simulated Total</span>
                      <span className="font-serif text-xl tabular-nums">
                        {formatNGN(pricing.total)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="booking-notes">
                    Optional Notes for Your Gentleman (Max 500 characters)
                  </Label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., Auntie Tosin asks about weddings early; please mention Q4 mergers gently."
                    className="w-full rounded-md border border-beige-muted bg-white px-3 py-2 text-sm text-charcoal placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
                  />
                </div>

                <div className="rounded-lg border border-burgundy/30 bg-burgundy/5 p-4 text-xs leading-relaxed text-charcoal">
                  <strong className="text-burgundy">Fictional Confirmation Disclaimer:</strong>{" "}
                  No payment will be requested or charged, and no real companion will be dispatched.{" "}
                  {isSignedIn
                    ? "Confirming saves this simulated booking and its pricing snapshot to your Personal Account."
                    : "Sign in or create an account below to save this simulated booking to your Personal Account."}
                </div>

                {isAuthLoaded && !isSignedIn ? (
                  <div className="rounded-xl border border-champagne/60 bg-emerald-deep p-5 text-ivory shadow-sm">
                    <div className="flex items-start gap-3">
                      <Lock className="mt-0.5 h-5 w-5 shrink-0 text-champagne" aria-hidden="true" />
                      <div className="space-y-1">
                        <h3 className="font-serif text-lg font-semibold">
                          Sign In Required to Confirm
                        </h3>
                        <p className="text-xs leading-relaxed text-ivory/80">
                          Your 5-stage configuration is preserved. Sign in or create a free account to save this booking and access your receipt across devices — or{" "}
                          <Link
                            href="/portal"
                            className="font-medium text-champagne underline underline-offset-4"
                          >
                            visit the public Demo Portal
                          </Link>{" "}
                          without logging in.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {/* Wizard Navigation */}
            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-neutral-soft pt-6 sm:flex-row sm:items-center sm:justify-between">
              {draft.currentStep > 1 ? (
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Back</span>
                </Button>
              ) : (
                <div />
              )}

              {draft.currentStep < 5 ? (
                <Button type="button" variant="default" size="lg" onClick={handleNext}>
                  <span>Continue</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              ) : !isAuthLoaded ? (
                <Button type="button" variant="gold" size="lg" disabled>
                  <span>Checking Account...</span>
                </Button>
              ) : !isSignedIn ? (
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    onClick={() => handleAuthRedirect("/sign-in")}
                  >
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    <span>Sign In to Confirm</span>
                  </Button>
                  <Button
                    type="button"
                    variant="gold"
                    size="lg"
                    onClick={() => handleAuthRedirect("/sign-up")}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Create Account</span>
                  </Button>
                </div>
              ) : (
                <Button
                  type="button"
                  variant="gold"
                  size="lg"
                  disabled={isSubmitting}
                  onClick={handleConfirm}
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? "Saving Booking..."
                      : "Confirm & Save to My Account"}
                  </span>
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-4">
          <BookingSummary
            draft={draft}
            onRequestAbandon={() => setAbandonDialogOpen(true)}
          />
        </div>
      </div>

      <ConfirmDialog
        open={abandonDialogOpen}
        onOpenChange={setAbandonDialogOpen}
        title="Abandon Booking Draft?"
        description="This clears your current gentleman, occasion, and add-on selections so you can start fresh."
        confirmLabel="Yes, Clear Draft"
        cancelLabel="Keep Editing"
        onConfirm={() => {
          abandonDraft();
          setNotes("");
          setStepError(null);
          if (isSignedIn) {
            fetch("/api/account/draft", { method: "DELETE" }).catch(() => {});
          }
          toast({
            title: "Booking draft cleared",
            description: "You can configure a fresh fictional companion anytime.",
          });
        }}
      />
    </div>
  );
}
