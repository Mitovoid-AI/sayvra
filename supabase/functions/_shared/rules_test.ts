import { assertEquals } from "jsr:@std/assert@1";
import { access, LIMITS, monthOf, proUntilFrom, wordCount } from "./rules.ts";

const now = new Date("2026-11-15T12:00:00Z");
const later = "2026-11-17T12:00:00Z";
const earlier = "2026-11-14T12:00:00Z";
const none = { dictations: 0, cleanups: 0 };

Deno.test("a new user is on the trial", () => {
  assertEquals(access({ trial_ends_at: later, pro_until: null }, none, now, "transcribe"), { ok: true, plan: "trial" });
});

Deno.test("an ended trial is refused", () => {
  assertEquals(access({ trial_ends_at: earlier, pro_until: null }, none, now, "transcribe"),
    { ok: false, plan: "none", reason: "trial_ended" });
});

Deno.test("Pro works after the trial has ended, until the paid period ends", () => {
  assertEquals(access({ trial_ends_at: earlier, pro_until: later }, none, now, "transcribe"), { ok: true, plan: "pro" });
  assertEquals(access({ trial_ends_at: earlier, pro_until: earlier }, none, now, "transcribe").ok, false);
});

Deno.test("the monthly dictation limit applies to trial and Pro", () => {
  const full = { dictations: LIMITS.monthlyDictations, cleanups: 0 };
  assertEquals(access({ trial_ends_at: earlier, pro_until: later }, full, now, "transcribe"),
    { ok: false, plan: "pro", reason: "limit_reached" });
  assertEquals(access({ trial_ends_at: later, pro_until: null }, full, now, "transcribe").reason, "limit_reached");
});

Deno.test("cleanups are limited by the dictations sent, so the proxy can't be used as a free AI service", () => {
  const p = { trial_ends_at: later, pro_until: null };
  const cap = 5 * LIMITS.cleanupsPerDictation + LIMITS.cleanupsSpare;
  assertEquals(access(p, { dictations: 5, cleanups: cap - 1 }, now, "cleanup").ok, true);
  assertEquals(access(p, { dictations: 5, cleanups: cap }, now, "cleanup").reason, "limit_reached");
});

Deno.test("month keys are UTC year-month", () => {
  assertEquals(monthOf(new Date("2026-11-30T23:59:59Z")), "2026-11");
  assertEquals(monthOf(new Date("2026-12-01T00:00:00Z")), "2026-12");
});

Deno.test("words are counted from the transcript", () => {
  assertEquals(wordCount("  Send the report by Wednesday.  "), 5);
  assertEquals(wordCount(""), 0);
});

Deno.test("Pro lasts to the latest end of the active subscriptions", () => {
  assertEquals(proUntilFrom({ active_subscriptions: [] }), null);
  assertEquals(proUntilFrom({
    active_subscriptions: [
      { status: "active", current_period_end: "2026-12-15T00:00:00Z" },
      { status: "trialing", current_period_end: "2027-11-15T00:00:00Z" },
    ],
  }), "2027-11-15T00:00:00.000Z");
  assertEquals(proUntilFrom({ active_subscriptions: [{ status: "canceled", current_period_end: later }] }), null);
});
