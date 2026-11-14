// Polar's webhook. It doesn't trust the event's own fields for the plan: after checking the signature it
// re-reads the customer's state from Polar and stores when Pro ends, so events arriving late or out of
// order still leave the right answer.
import { proUntilFrom } from "../_shared/rules.ts";
import { admin, fail, json, polar } from "../_shared/server.ts";
import { externalIdOf, verified } from "../_shared/webhook.ts";

const SECRET = Deno.env.get("POLAR_WEBHOOK_SECRET") ?? "";

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method", "Use POST.");
  const body = await req.text();
  if (!verified(SECRET, body, req.headers)) return fail(403, "signature", "Bad signature.");
  const event = JSON.parse(body);
  const userId = externalIdOf(event);
  if (!userId) return json(202, { ignored: event.type }); // a customer not made by Sayvra's checkout

  const r = await polar(`/v1/customers/external/${encodeURIComponent(userId)}/state`);
  const state = r.status === 404 ? null : await r.json();
  const { error } = await admin.from("profiles").update({
    pro_until: state ? proUntilFrom(state) : null,
    polar_customer_id: state?.id ?? null,
    updated_at: new Date().toISOString(),
  }).eq("id", userId);
  if (error) {
    console.error("profile update failed", error);
    return fail(500, "db", "Couldn't save."); // Polar retries
  }
  return json(200, { ok: true });
});
