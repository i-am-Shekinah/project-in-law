import type { PrismaClient } from "@/generated/prisma/client";
import { getDb } from "@/lib/db";
import {
  DatabaseUnavailableError,
  NotFoundError,
  ValidationError,
} from "@/lib/services/account-errors";
import { notificationMarkReadSchema } from "@/lib/validation";
import type {
  NotificationCategory,
  PersonalNotification,
} from "@/types/account";

export type AccountNotificationDb = Pick<PrismaClient, "notification">;

function serializeNotification(record: {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: string;
  readAt: Date | null;
  createdAt: Date;
}): PersonalNotification {
  return {
    id: record.id,
    userId: record.userId,
    title: record.title,
    message: record.message,
    category: record.category as NotificationCategory,
    readAt: record.readAt ? record.readAt.toISOString() : null,
    createdAt: record.createdAt.toISOString(),
  };
}

/**
 * Lists all notifications owned by the given userId, newest first.
 */
export async function listPersonalNotifications(
  userId: string,
  db: AccountNotificationDb = getDb()
): Promise<PersonalNotification[]> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  try {
    const records = await db.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return records.map(serializeNotification);
  } catch {
    throw new DatabaseUnavailableError();
  }
}

/**
 * Marks a single notification as read only if owned by userId.
 */
export async function markPersonalNotificationRead(
  userId: string,
  rawNotificationId: unknown,
  db: AccountNotificationDb = getDb()
): Promise<{ notificationId: string; readAt: string }> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  const parsed = notificationMarkReadSchema.safeParse({
    notificationId: rawNotificationId,
  });
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Invalid notification identifier."
    );
  }

  const notificationId = parsed.data.notificationId;

  try {
    const existing = await db.notification.findFirst({
      where: {
        id: notificationId,
        userId,
      },
    });

    if (!existing) {
      throw new NotFoundError("Notification not found.");
    }

    if (existing.readAt) {
      return {
        notificationId: existing.id,
        readAt: existing.readAt.toISOString(),
      };
    }

    const now = new Date();
    await db.notification.updateMany({
      where: {
        id: notificationId,
        userId,
        readAt: null,
      },
      data: {
        readAt: now,
      },
    });

    return {
      notificationId,
      readAt: now.toISOString(),
    };
  } catch (error) {
    if (error instanceof NotFoundError || error instanceof ValidationError) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}

/**
 * Marks all unread notifications belonging to userId as read.
 */
export async function markAllPersonalNotificationsRead(
  userId: string,
  db: AccountNotificationDb = getDb()
): Promise<{ updatedCount: number }> {
  if (!userId) {
    throw new ValidationError("Authenticated user ID is required.");
  }

  try {
    const result = await db.notification.updateMany({
      where: {
        userId,
        readAt: null,
      },
      data: {
        readAt: new Date(),
      },
    });

    return { updatedCount: result.count };
  } catch {
    throw new DatabaseUnavailableError();
  }
}
