import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { getPersonalBookingById } from "@/lib/services/account-bookings";
import { accountErrorResponse, NotFoundError } from "@/lib/services/account-errors";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const account = await getOrCreateUser();
    const { id } = await context.params;
    const booking = await getPersonalBookingById(account.user.id, id);

    if (!booking) {
      throw new NotFoundError("Booking not found.");
    }

    return NextResponse.json({ booking }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
