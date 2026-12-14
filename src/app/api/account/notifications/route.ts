import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { accountErrorResponse } from "@/lib/services/account-errors";
import { listPersonalNotifications } from "@/lib/services/account-notifications";

export async function GET() {
  try {
    const account = await getOrCreateUser();
    const notifications = await listPersonalNotifications(account.user.id);
    return NextResponse.json({ notifications }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
