// POST /functions/v1/portal  ->  { "url": "<Polar customer portal>" } to manage or cancel the subscription.
import { fail, json, polar, userOf } from "../_shared/server.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method", "Use POST.");
  const user = await userOf(req);
  if (!user) return fail(401, "signed_out", "Sign in to Sayvra again.");
  try {
    const r = await polar("/v1/customer-sessions/", {
      method: "POST",
      body: JSON.stringify({ external_customer_id: user.id }),
    });
    if (r.status === 404) return fail(404, "no_subscription", "You don't have a subscription yet.");
    const session = await r.json();
    return json(200, { url: session.customer_portal_url });
  } catch (e) {
    console.error(e);
    return fail(502, "polar", "Couldn't open the subscription page. Try again in a minute.");
  }
});
