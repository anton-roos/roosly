import { NextResponse, type NextRequest } from "next/server";
import { completeSignup } from "@/lib/whatsapp";

/**
 * The redirect URI for Meta-hosted Embedded Signup. Always redirects on, so the
 * code never stays in the address bar or reaches analytics.
 */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const finish = (status: string) =>
    NextResponse.redirect(new URL(`/whatsapp?status=${status}`, request.url));

  if (params.get("error")) {
    const cancelled = params.get("error") === "access_denied";
    if (!cancelled) console.error("WhatsApp signup error from Meta:", params.get("error"));
    return finish(cancelled ? "cancelled" : "error");
  }

  const code = params.get("code");
  if (!code) {
    // Log names only: Meta doesn't document what it sends here.
    console.error("WhatsApp signup returned no code. Parameters:", [...params.keys()]);
    return finish("pending");
  }

  try {
    const connected = await completeSignup(code);
    if (connected === 0) console.error("WhatsApp signup token listed no WhatsApp accounts.");
    return finish(connected > 0 ? "connected" : "pending");
  } catch (error) {
    console.error("WhatsApp signup failed:", error);
    return finish("error");
  }
}
