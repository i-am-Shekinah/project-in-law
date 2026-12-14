import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { getOrCreateUser } from "@/lib/auth";
import { accountErrorResponse, ValidationError } from "@/lib/services/account-errors";
import {
  getPersonalProfile,
  updatePersonalProfile,
} from "@/lib/services/account-profile";

export async function GET() {
  try {
    const account = await getOrCreateUser();
    const profile = await getPersonalProfile(account.user.id);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const account = await getOrCreateUser();

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      throw new ValidationError("Invalid JSON request body.");
    }

    const profile = await updatePersonalProfile(account.user.id, body);
    return NextResponse.json({ profile }, { status: 200 });
  } catch (error) {
    return accountErrorResponse(error);
  }
}
