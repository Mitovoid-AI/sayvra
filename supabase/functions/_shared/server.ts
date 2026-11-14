// Helpers shared by the functions: the admin database client, the signed-in user, JSON replies and the
// user's profile and usage for this month.
import { createClient, type User } from "npm:@supabase/supabase-js@2";
import { monthOf } from "./rules.ts";

// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set by Supabase in every function.
export const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

/** The error shape the apps read: { error: { code, message } }. */
export function fail(status: number, code: string, message: string): Response {
  return json(status, { error: { code, message } });
}

/** The user whose Supabase session token is in the Authorization header, or null. */
export async function userOf(req: Request): Promise<User | null> {
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await admin.auth.getUser(token);
  return error ? null : data.user;
}

export type Profile = { trial_ends_at: string; pro_until: string | null; email: string | null };
export type Usage = { dictations: number; cleanups: number; words: number };

export async function profileOf(userId: string): Promise<Profile | null> {
  const { data } = await admin.from("profiles").select("trial_ends_at, pro_until, email").eq("id", userId)
    .maybeSingle();
  return data;
}

export async function usageOf(userId: string, now: Date): Promise<Usage> {
  const { data } = await admin.from("usage").select("dictations, cleanups, words")
    .eq("user_id", userId).eq("month", monthOf(now)).maybeSingle();
  return data ?? { dictations: 0, cleanups: 0, words: 0 };
}

export async function bumpUsage(userId: string, now: Date, add: Partial<Usage>): Promise<void> {
  const { error } = await admin.rpc("bump_usage", {
    p_user: userId,
    p_month: monthOf(now),
    p_dictations: add.dictations ?? 0,
    p_cleanups: add.cleanups ?? 0,
    p_words: add.words ?? 0,
  });
  if (error) console.error("bump_usage failed", error);
}

/** A call to Polar's API (POLAR_API is the sandbox or live base URL). Throws on a non-2xx reply. */
export async function polar(path: string, init: RequestInit = {}): Promise<Response> {
  const base = Deno.env.get("POLAR_API") ?? "https://sandbox-api.polar.sh";
  const r = await fetch(base + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${Deno.env.get("POLAR_ACCESS_TOKEN")}`,
      "Content-Type": "application/json",
      ...init.headers,
    },
  });
  if (!r.ok && r.status !== 404) throw new Error(`Polar ${path} returned ${r.status}: ${await r.text()}`);
  return r;
}
