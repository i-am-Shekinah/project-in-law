import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import {
  createPersonalBooking,
  listPersonalBookings,
} from "@/lib/services/account-bookings";
import {
  accountErrorResponse,
  ValidationError,
} from "@/lib/services/account-errors";

export async function GET() {
  try {
    const account = await getOrCreateUser();
    const bookings = await listPersonalBookings(account.user.id);
    return NextResponse.json({ bookings }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const account = await getOrCreateUser();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const result = await createPersonalBooking(account.user.id, body);
    return NextResponse.json(
      {
        booking: result.booking,
        idempotentReplay: result.idempotentReplay,
      },
      { status: result.idempotentReplay ? 200 : 201 }
    );
  } catch (error) {
    return accountErrorResponse(error);
  }
}
