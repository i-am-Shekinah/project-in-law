import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { accountErrorResponse } from "@/lib/services/account-errors";
import { markAllPersonalNotificationsRead } from "@/lib/services/account-notifications";

export async function POST() {
  try {
    const account = await getOrCreateUser();
    const result = await markAllPersonalNotificationsRead(account.user.id);
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
