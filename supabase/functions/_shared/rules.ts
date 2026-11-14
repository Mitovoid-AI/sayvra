// Who may dictate through Sayvra's server, and how much. Pure functions, tested in rules_test.ts.

export const LIMITS = {
  monthlyDictations: 4000, // fair use for trial and Pro
  cleanupsPerDictation: 3, // the cleanup model, its fallback and one retry
  cleanupsSpare: 20, // retries from History ("Transcribe again")
};

export type Plan = "pro" | "trial" | "none";
export type Reason = "trial_ended" | "limit_reached";
export type Access = { ok: boolean; plan: Plan; reason?: Reason };

type Profile = { trial_ends_at: string; pro_until: string | null };
type Usage = { dictations: number; cleanups: number };

export function planOf(p: Profile, now: Date): Plan {
  if (p.pro_until && new Date(p.pro_until) > now) return "pro";
  if (new Date(p.trial_ends_at) > now) return "trial";
  return "none";
}

/** Whether a transcription or a cleanup request may go to Groq now. */
export function access(p: Profile, u: Usage, now: Date, kind: "transcribe" | "cleanup"): Access {
  const plan = planOf(p, now);
  if (plan === "none") return { ok: false, plan, reason: "trial_ended" };
  const full = kind === "transcribe"
    ? u.dictations >= LIMITS.monthlyDictations
    : u.cleanups >= u.dictations * LIMITS.cleanupsPerDictation + LIMITS.cleanupsSpare;
  return full ? { ok: false, plan, reason: "limit_reached" } : { ok: true, plan };
}

/** "YYYY-MM" in UTC: the key usage is counted under. */
export function monthOf(d: Date): string {
  return d.toISOString().slice(0, 7);
}

export function wordCount(text: string): number {
  const t = text.trim();
  return t ? t.split(/\s+/).length : 0;
}

type Subscription = { status: string; current_period_end?: string | null };

/** From Polar's customer state: the latest paid-period end among active subscriptions, or null. */
export function proUntilFrom(state: { active_subscriptions?: Subscription[] }): string | null {
  const ends = (state.active_subscriptions ?? [])
    .filter((s) => (s.status === "active" || s.status === "trialing") && s.current_period_end)
    .map((s) => new Date(s.current_period_end!).getTime());
  return ends.length ? new Date(Math.max(...ends)).toISOString() : null;
}
