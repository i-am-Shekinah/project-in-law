import type { WebhookEvent } from "@clerk/nextjs/server";
import type { PrismaClient } from "@/generated/prisma/client";
import { syncUserFromIdentity } from "@/lib/auth";
import { getDb } from "@/lib/db";

export type WebhookProcessResult =
  | { handled: false; type: string }
  | { handled: true; type: "user.created"; userId: string }
  | { handled: true; type: "user.updated"; updatedCount: number }
  | { handled: true; type: "user.deleted"; deleted: boolean };

function extractPrimaryEmail(data: {
  email_addresses?: Array<{ id?: string; email_address: string }>;
  primary_email_address_id?: string | null;
}): string | null {
  const addresses = data.email_addresses ?? [];
  if (data.primary_email_address_id) {
    const match = addresses.find((a) => a.id === data.primary_email_address_id);
    if (match?.email_address) return match.email_address;
  }
  return addresses[0]?.email_address ?? null;
}

/**
 * Processes verified Clerk user lifecycle webhook events idempotently.
 * Account deletion executes inside a transaction and cascades across
 * Profile, Booking, BookingAddOn, BookingDraft, and Notification.
 */
export async function handleClerkWebhookEvent(
  event: WebhookEvent,
  db: Pick<PrismaClient, "user" | "profile" | "$transaction"> = getDb()
): Promise<WebhookProcessResult> {
  if (event.type === "user.created") {
    const email = extractPrimaryEmail(event.data);
    const { user } = await syncUserFromIdentity(
      {
        clerkUserId: event.data.id,
        email,
        firstName: event.data.first_name ?? null,
        lastName: event.data.last_name ?? null,
        username: event.data.username ?? null,
      },
      db
    );
    return { handled: true, type: "user.created", userId: user.id };
  }

  if (event.type === "user.updated") {
    const email = extractPrimaryEmail(event.data);
    const result = await db.user.updateMany({
      where: { clerkUserId: event.data.id },
      data: {
        email,
        firstName: event.data.first_name ?? null,
        lastName: event.data.last_name ?? null,
      },
    });
    return { handled: true, type: "user.updated", updatedCount: result.count };
  }

  if (event.type === "user.deleted") {
    const clerkUserId = event.data.id;
    if (!clerkUserId) {
      return { handled: true, type: "user.deleted", deleted: false };
    }

    const deleted = await db.$transaction(
      async (tx) => {
        const result = await tx.user.deleteMany({
          where: { clerkUserId },
        });
        return result.count > 0;
      },
      { maxWait: 10_000, timeout: 20_000 }
    );

    return { handled: true, type: "user.deleted", deleted };
  }

  return { handled: false, type: event.type };
}
