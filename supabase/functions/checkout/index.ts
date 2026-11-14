// POST /functions/v1/checkout  { "interval": "month" | "year" }  ->  { "url": "<Polar checkout>" }
// The checkout carries the user's ID (external_customer_id), so Polar's webhook can find them after paying.
import { fail, json, polar, userOf } from "../_shared/server.ts";

const PRODUCTS: Record<string, string | undefined> = {
  month: Deno.env.get("POLAR_PRODUCT_MONTH"),
  year: Deno.env.get("POLAR_PRODUCT_YEAR"),
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method", "Use POST.");
  const user = await userOf(req);
  if (!user) return fail(401, "signed_out", "Sign in to Sayvra again.");
  const { interval } = await req.json().catch(() => ({}));
  const product = PRODUCTS[interval];
  if (!product) return fail(400, "bad_request", "Choose monthly or yearly.");
  try {
    const r = await polar("/v1/checkouts/", {
      method: "POST",
      body: JSON.stringify({
        products: [product],
        external_customer_id: user.id,
        customer_email: user.email,
        success_url: Deno.env.get("CHECKOUT_SUCCESS_URL") ?? "https://mitovoid-ai.github.io/saylo/?paid=1",
      }),
    });
    const checkout = await r.json();
    return json(200, { url: checkout.url });
  } catch (e) {
    console.error(e);
    return fail(502, "polar", "Couldn't open checkout. Try again in a minute.");
  }
});
