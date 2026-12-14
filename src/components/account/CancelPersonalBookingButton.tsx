"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useToast } from "@/components/ui/toast-provider";

export function CancelPersonalBookingButton({
  bookingId,
  bookingReference,
}: {
  bookingId: string;
  bookingReference: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = React.useState(false);
  const [cancelling, setCancelling] = React.useState(false);

  const handleConfirmCancel = async () => {
    setCancelling(true);
    try {
      const res = await fetch(`/api/account/bookings/${bookingId}/cancel`, {
        method: "POST",
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        throw new Error(payload.error ?? "Unable to cancel this booking.");
      }

      toast({
        title: "Booking cancelled",
        description: `Reference ${bookingReference} remains in your personal history as cancelled.`,
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Cancellation failed",
        description:
          error instanceof Error ? error.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setCancelling(false);
    }
  };

  return (
    <>
      <Button
        type="button"
        variant="burgundy"
        size="sm"
        disabled={cancelling}
        onClick={() => setOpen(true)}
      >
        <Ban className="h-4 w-4" aria-hidden="true" />
        <span>{cancelling ? "Cancelling..." : "Cancel Booking"}</span>
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Cancel This Booking?"
        description={`Reference ${bookingReference} will be marked as cancelled and remain visible in your personal booking history.`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Booking"
        onConfirm={handleConfirmCancel}
      />
    </>
  );
}
