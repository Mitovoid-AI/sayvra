// The Groq proxy for trial and Pro users. It mirrors Groq's two endpoints, so the apps only change the base URL
// and send their Sayvra session instead of a Groq key:
//   POST /functions/v1/groq/audio/transcriptions   (multipart: file, prompt, language)
//   POST /functions/v1/groq/chat/completions       (JSON, Sayvra's cleanup models only)
// Each request is checked against the user's plan and this month's usage, sent with the server's Groq key,
// and counted. Groq's own reply (and its errors, such as 429) is passed back unchanged.
import { access, wordCount } from "../_shared/rules.ts";
import { bumpUsage, fail, profileOf, usageOf, userOf } from "../_shared/server.ts";

const GROQ = "https://api.groq.com/openai/v1";
const ASR_MODEL = "whisper-large-v3-turbo";
const CLEANUP_MODELS = new Set(["qwen/qwen3.8-27b", "openai/gpt-oss-120b"]);
const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // ~15 min of the apps' MP3/AAC; Groq's own cap is 25 MB
const MAX_PROMPT_CHARS = 1500; // the Whisper spelling hint
const MAX_MESSAGE_CHARS = 60_000; // system prompt + transcript
const MAX_TOKENS = 1000;

const MESSAGES = {
  trial_ended: "Your 3-day trial has ended. Upgrade to Sayvra Pro, or add your own Groq key in Settings.",
  limit_reached: "You've reached this month's fair-use limit. It resets on the 1st.",
};

Deno.serve(async (req) => {
  if (req.method !== "POST") return fail(405, "method", "Use POST.");
  const user = await userOf(req);
  if (!user) return fail(401, "signed_out", "Sign in to Sayvra again.");
  const path = new URL(req.url).pathname;
  const kind = path.endsWith("/audio/transcriptions") ? "transcribe"
    : path.endsWith("/chat/completions") ? "cleanup" : null;
  if (!kind) return fail(404, "not_found", "Unknown endpoint.");

  const now = new Date();
  const [profile, usage] = await Promise.all([profileOf(user.id), usageOf(user.id, now)]);
  if (!profile) return fail(403, "no_profile", "Your account isn't set up. Sign out and sign in again.");
  const allowed = access(profile, usage, now, kind);
  if (!allowed.ok) return fail(402, allowed.reason!, MESSAGES[allowed.reason!]);

  return kind === "transcribe" ? await transcribe(req, user.id, now) : await cleanup(req, user.id, now);
});

async function transcribe(req: Request, userId: string, now: Date): Promise<Response> {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, "bad_request", "Expected a multipart upload.");
  }
  const file = form.get("file");
  if (!(file instanceof File)) return fail(400, "bad_request", "No audio file.");
  if (file.size > MAX_AUDIO_BYTES) return fail(413, "too_large", "This recording is too long to send.");

  const out = new FormData();
  out.set("file", file, file.name || "audio.mp3");
  out.set("model", ASR_MODEL);
  out.set("response_format", "json");
  out.set("temperature", "0");
  const prompt = form.get("prompt");
  if (typeof prompt === "string" && prompt) out.set("prompt", prompt.slice(0, MAX_PROMPT_CHARS));
  const language = form.get("language");
  if (typeof language === "string" && /^[a-z]{2,3}$/.test(language)) out.set("language", language);

  const r = await fetch(`${GROQ}/audio/transcriptions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("GROQ_API_KEY")}` },
    body: out,
  });
  const body = await r.text();
  if (r.ok) {
    let text = "";
    try {
      text = JSON.parse(body).text ?? "";
    } catch { /* counted as zero words */ }
    await bumpUsage(userId, now, { dictations: 1, words: wordCount(text) });
  }
  return new Response(body, { status: r.status, headers: { "Content-Type": "application/json" } });
}

async function cleanup(req: Request, userId: string, now: Date): Promise<Response> {
  // deno-lint-ignore no-explicit-any
  let input: any;
  try {
    input = await req.json();
  } catch {
    return fail(400, "bad_request", "Expected JSON.");
  }
  if (!CLEANUP_MODELS.has(input?.model)) return fail(400, "bad_model", "That model isn't available.");
  const messages = Array.isArray(input.messages) ? input.messages : [];
  const valid = messages.length > 0 && messages.length <= 4 && messages.every((m: { role?: unknown; content?: unknown }) =>
    (m.role === "system" || m.role === "user") && typeof m.content === "string"
  );
  if (!valid) return fail(400, "bad_request", "Unexpected messages.");
  const chars = messages.reduce((n: number, m: { content: string }) => n + m.content.length, 0);
  if (chars > MAX_MESSAGE_CHARS) return fail(413, "too_large", "This dictation is too long to clean up.");

  // Only the fields Sayvra's cleanup sends; anything else (tools, streaming, n) is dropped.
  const body: Record<string, unknown> = {
    model: input.model,
    messages,
    temperature: 0,
    max_tokens: Math.min(Number(input.max_tokens) || MAX_TOKENS, MAX_TOKENS),
  };
  if (["none", "low"].includes(input.reasoning_effort)) body.reasoning_effort = input.reasoning_effort;
  if (input.include_reasoning === false) body.include_reasoning = false;

  const r = await fetch(`${GROQ}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${Deno.env.get("GROQ_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (r.ok) await bumpUsage(userId, now, { cleanups: 1 });
  return new Response(r.body, { status: r.status, headers: { "Content-Type": "application/json" } });
}
