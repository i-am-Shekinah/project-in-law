import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import {
  deletePersonalBookingDraft,
  getPersonalBookingDraft,
  savePersonalBookingDraft,
} from "@/lib/services/account-drafts";
import {
  accountErrorResponse,
  ValidationError,
} from "@/lib/services/account-errors";

export async function GET() {
  try {
    const account = await getOrCreateUser();
    const draft = await getPersonalBookingDraft(account.user.id);
    return NextResponse.json({ draft }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const account = await getOrCreateUser();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const draft = await savePersonalBookingDraft(account.user.id, body);
    return NextResponse.json({ draft }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}

export async function DELETE() {
  try {
    const account = await getOrCreateUser();
    await deletePersonalBookingDraft(account.user.id);
    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
