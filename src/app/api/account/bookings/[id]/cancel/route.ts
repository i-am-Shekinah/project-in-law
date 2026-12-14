import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { cancelPersonalBooking } from "@/lib/services/account-bookings";
import { accountErrorResponse } from "@/lib/services/account-errors";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const account = await getOrCreateUser();
    const { id } = await context.params;
    const booking = await cancelPersonalBooking(account.user.id, id);
    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
