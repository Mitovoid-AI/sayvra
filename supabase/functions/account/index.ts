// GET /functions/v1/account: what the apps' Account screens show.
import { LIMITS, monthOf, planOf } from "../_shared/rules.ts";
import { fail, json, profileOf, usageOf, userOf } from "../_shared/server.ts";

Deno.serve(async (req) => {
  const user = await userOf(req);
  if (!user) return fail(401, "signed_out", "Sign in to Sayvra again.");
  const now = new Date();
  const [profile, usage] = await Promise.all([profileOf(user.id), usageOf(user.id, now)]);
  if (!profile) return fail(403, "no_profile", "Your account isn't set up. Sign out and sign in again.");
  return json(200, {
    email: user.email,
    name: user.user_metadata?.full_name ?? user.user_metadata?.name ?? null,
    plan: planOf(profile, now),
    trial_ends_at: profile.trial_ends_at,
    pro_until: profile.pro_until,
    usage: { month: monthOf(now), dictations: usage.dictations, words: usage.words },
    limits: { monthly_dictations: LIMITS.monthlyDictations },
  });
});
