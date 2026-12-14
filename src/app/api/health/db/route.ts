import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    await db.$queryRaw`SELECT 1`;
    return NextResponse.json(
      { ok: true, database: "connected" },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, database: "unavailable" },
      { status: 503 }
    );
  }
}
