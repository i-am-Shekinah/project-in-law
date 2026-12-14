import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { listPersonalBookings } from "@/lib/services/account-bookings";
import { accountErrorResponse } from "@/lib/services/account-errors";

export async function GET() {
  try {
    const account = await getOrCreateUser();
    const bookings = await listPersonalBookings(account.user.id);
    return NextResponse.json({ bookings }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
