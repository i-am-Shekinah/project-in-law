import { verifyWebhook } from "@clerk/nextjs/webhooks";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { handleClerkWebhookEvent } from "@/lib/services/clerk-webhook";

export async function POST(req: NextRequest) {
  let event;
  try {
    event = await verifyWebhook(req);
  } catch (error) {
    console.error("Clerk webhook verification failed:", error);
    return NextResponse.json(
      { error: "Webhook verification failed." },
      { status: 400 }
    );
  }

  try {
    const result = await handleClerkWebhookEvent(event);
    return NextResponse.json({ ok: true, ...result }, { status: 200 });
  } catch (error) {
    console.error("Clerk webhook processing error:", error);
    return NextResponse.json(
      { error: "Failed to process webhook event." },
      { status: 500 }
    );
  }
}
