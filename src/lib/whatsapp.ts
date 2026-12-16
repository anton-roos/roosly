import { neon } from "@neondatabase/serverless";

const GRAPH = "https://graph.facebook.com/v27.0";

export interface PhoneNumber {
  id: string;
  display_phone_number?: string;
  verified_name?: string;
}

export interface WhatsAppAccount {
  waba_id: string;
  owner_business_id: string | null;
  phone_numbers: PhoneNumber[];
  subscribed: boolean;
  created_at: Date;
}

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} environment variable is not set.`);
  return value;
}

function db() {
  return neon(requireEnv("DATABASE_URL"));
}

class GraphError extends Error {
  constructor(message: string, readonly subcode?: number) {
    super(message);
  }
}

async function graph<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${GRAPH}${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body || body.error) {
    // Leave the query string out: it can hold the app secret.
    throw new GraphError(
      `Meta ${path.split("?")[0]} failed (${res.status}): ${body?.error?.message ?? "no details"}`,
      body?.error?.error_subcode,
    );
  }
  return body as T;
}

/** Trades the short-lived code from the signup redirect for a business token. */
async function exchangeCode(code: string): Promise<string> {
  const params = new URLSearchParams({
    client_id: requireEnv("META_APP_ID"),
    client_secret: requireEnv("META_APP_SECRET"),
    code,
  });
  const exchange = (query: URLSearchParams) =>
    graph<{ access_token: string }>(`/oauth/access_token?${query}`);

  const withRedirect = new URLSearchParams(params);
  withRedirect.set("redirect_uri", requireEnv("META_SIGNUP_REDIRECT_URI"));
  try {
    return (await exchange(withRedirect)).access_token;
  } catch (error) {
    // 36008: redirect_uri mismatch. Meta's login docs require redirect_uri, but
    // its Embedded Signup docs leave it out, so try that form too.
    if (!(error instanceof GraphError) || error.subcode !== 36008) throw error;
    return (await exchange(params)).access_token;
  }
}

/** The WhatsApp Business accounts the customer gave this token access to. */
async function getSharedAccountIds(token: string): Promise<string[]> {
  const params = new URLSearchParams({
    input_token: token,
    access_token: `${requireEnv("META_APP_ID")}|${requireEnv("META_APP_SECRET")}`,
  });
  const { data } = await graph<{
    data: { granular_scopes?: { scope: string; target_ids?: (string | number)[] }[] };
  }>(`/debug_token?${params}`);
  const ids = (data.granular_scopes ?? [])
    .filter((s) => s.scope === "whatsapp_business_management")
    .flatMap((s) => s.target_ids ?? []);
  return [...new Set(ids.map(String))];
}

/**
 * Finishes a signup: subscribes our app to each shared account and records it.
 * The token is not stored. Returns how many accounts were connected.
 */
export async function completeSignup(code: string): Promise<number> {
  const token = await exchangeCode(code);
  const ids = await getSharedAccountIds(token);
  const headers = { Authorization: `Bearer ${token}` };

  for (const id of ids) {
    await graph(`/${id}/subscribed_apps`, { method: "POST", headers });
    const { data: phones } = await graph<{ data: PhoneNumber[] }>(
      `/${id}/phone_numbers?fields=id,display_phone_number,verified_name`,
      { headers },
    );
    await db()`
      INSERT INTO whatsapp_accounts (waba_id, phone_numbers, subscribed)
      VALUES (${id}, ${JSON.stringify(phones)}::jsonb, TRUE)
      ON CONFLICT (waba_id) DO UPDATE SET
        phone_numbers = EXCLUDED.phone_numbers,
        subscribed = TRUE,
        updated_at = CURRENT_TIMESTAMP
    `;
  }
  return ids.length;
}

/** Records an account reported by Meta's PARTNER_ADDED webhook. */
export async function recordPartnerAdded(wabaId: string, ownerBusinessId?: string) {
  await db()`
    INSERT INTO whatsapp_accounts (waba_id, owner_business_id)
    VALUES (${wabaId}, ${ownerBusinessId ?? null})
    ON CONFLICT (waba_id) DO UPDATE SET
      owner_business_id = COALESCE(EXCLUDED.owner_business_id, whatsapp_accounts.owner_business_id),
      updated_at = CURRENT_TIMESTAMP
  `;
}

export async function listWhatsAppAccounts(): Promise<WhatsAppAccount[]> {
  const rows = await db()`SELECT * FROM whatsapp_accounts ORDER BY created_at DESC`;
  return rows as WhatsAppAccount[];
}
