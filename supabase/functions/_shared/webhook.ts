// Checking Polar's webhook signature and reading which user an event is about. Tested in webhook_test.ts.
import { Webhook } from "npm:standardwebhooks@1";

/** Polar signs with Standard Webhooks (secrets from 8 Sep 2026) or, for older secrets, with the base64 of the
 *  whole "whsec_..." string as the key. Either passes. */
export function verified(secret: string, body: string, headers: Headers): boolean {
  if (!secret) return false;
  const h = {
    "webhook-id": headers.get("webhook-id") ?? "",
    "webhook-timestamp": headers.get("webhook-timestamp") ?? "",
    "webhook-signature": headers.get("webhook-signature") ?? "",
  };
  for (const key of [secret, btoa(secret)]) {
    try {
      new Webhook(key).verify(body, h);
      return true;
    } catch { /* try the other form */ }
  }
  return false;
}

/** The user's ID, from a customer event (data.external_id) or a subscription event (data.customer). */
// deno-lint-ignore no-explicit-any
export function externalIdOf(event: any): string | null {
  return event?.data?.external_id ?? event?.data?.customer?.external_id ?? null;
}
