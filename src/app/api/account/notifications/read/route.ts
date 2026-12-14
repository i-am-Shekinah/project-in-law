import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { accountErrorResponse, ValidationError } from "@/lib/services/account-errors";
import { markPersonalNotificationRead } from "@/lib/services/account-notifications";

export async function POST(req: NextRequest) {
  try {
    const account = await getOrCreateUser();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const notificationId =
      typeof body === "object" && body !== null && "notificationId" in body
        ? (body as { notificationId?: unknown }).notificationId
        : undefined;

    const result = await markPersonalNotificationRead(
      account.user.id,
      notificationId
    );
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
