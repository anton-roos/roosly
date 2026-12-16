import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { recordPartnerAdded, requireEnv } from "@/lib/whatsapp";

interface WebhookBody {
  object?: string;
  entry?: {
    changes?: {
      field?: string;
      value?: {
        event?: string;
        waba_info?: { waba_id?: string; owner_business_id?: string };
      };
    }[];
  }[];
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Meta calls this once, when the webhook is set up in the App Dashboard. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const expected = requireEnv("META_WEBHOOK_VERIFY_TOKEN");
  if (
    params.get("hub.mode") === "subscribe" &&
    safeEqual(params.get("hub.verify_token") ?? "", expected)
  ) {
    return new NextResponse(params.get("hub.challenge"), {
      headers: { "Content-Type": "text/plain" },
    });
  }
  return new NextResponse("Forbidden", { status: 403 });
}

export async function POST(request: NextRequest) {
  const raw = await request.text();
  const signature =
    "sha256=" + createHmac("sha256", requireEnv("META_APP_SECRET")).update(raw).digest("hex");
  if (!safeEqual(request.headers.get("x-hub-signature-256") ?? "", signature)) {
    return new NextResponse("Invalid signature", { status: 401 });
  }

  const body = JSON.parse(raw) as WebhookBody;
  for (const change of (body.entry ?? []).flatMap((e) => e.changes ?? [])) {
    const account = change.value?.waba_info;
    if (
      change.field === "account_update" &&
      change.value?.event === "PARTNER_ADDED" &&
      account?.waba_id
    ) {
      // If this throws, the 500 makes Meta send the event again.
      await recordPartnerAdded(account.waba_id, account.owner_business_id);
    }
  }
  return new NextResponse("OK");
}
