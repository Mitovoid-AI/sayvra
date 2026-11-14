import { assertEquals } from "jsr:@std/assert@1";
import { Webhook } from "npm:standardwebhooks@1";
import { externalIdOf, verified } from "./webhook.ts";

const body = JSON.stringify({ type: "customer.state_changed", data: { external_id: "user-1" } });
const secret = "whsec_" + btoa("a test secret that is long enough!");

function signed(key: string, payload = body): Headers {
  const id = "msg_1";
  const at = new Date();
  const signature = new Webhook(key).sign(id, at, payload);
  return new Headers({
    "webhook-id": id,
    "webhook-timestamp": String(Math.floor(at.getTime() / 1000)),
    "webhook-signature": signature,
  });
}

Deno.test("a Standard Webhooks signature with the secret as given passes", () => {
  assertEquals(verified(secret, body, signed(secret)), true);
});

Deno.test("an older Polar signature (key = base64 of the whole secret) passes", () => {
  assertEquals(verified(secret, body, signed(btoa(secret))), true);
});

Deno.test("a changed body, a wrong secret or no secret fails", () => {
  assertEquals(verified(secret, body.replace("user-1", "user-2"), signed(secret)), false);
  assertEquals(verified("whsec_" + btoa("another secret, also long enough"), body, signed(secret)), false);
  assertEquals(verified("", body, signed(secret)), false);
});

Deno.test("the user ID comes from customer and subscription events", () => {
  assertEquals(externalIdOf({ data: { external_id: "u1" } }), "u1");
  assertEquals(externalIdOf({ data: { customer: { external_id: "u2" } } }), "u2");
  assertEquals(externalIdOf({ data: { customer: { external_id: null } } }), null);
});
