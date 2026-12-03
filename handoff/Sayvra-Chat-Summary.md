# Sayvra: summary of the Windows and Android features and releases chat (2026-10-31 to 2026-12-03)

A compact replacement for the 16 MB chat export, to continue the work in another Claude account. Every code reference links to the repo on GitHub.

To resume:
1. In a clone of the repo, run `git pull`. This file is then at `handoff/Sayvra-Chat-Summary.md`.
2. Start Claude Code there and say "Read handoff/Sayvra-Chat-Summary.md and continue from Open tasks".

Without the repo copy, attach this file instead.

Between 2026-11-08 and 2026-11-23 another chat did the Saylo → Sayvra rename, a hang fix and the Pro server code; it is summarised again in sections 5 and 7 so this file stands alone.

- **Repo:** https://github.com/Mitovoid-AI/sayvra
  - no license file, branch `main`, 17 commits, head [`fa5b2e0`](https://github.com/Mitovoid-AI/sayvra/commit/fa5b2e0);
  - renamed from `Mitovoid-AI/saylo`; GitHub redirects the old URLs.
- **Live:**
  - website https://mitovoid-ai.github.io/sayvra/;
  - latest release [v0.1.16](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.16).
- **Full reference:** [README.md](https://github.com/Mitovoid-AI/sayvra/blob/main/README.md)
- **Pro plan:** tracking issue [#12](https://github.com/Mitovoid-AI/sayvra/issues/12)

## 1. The goal

Sayvra is a Wispr Flow-style dictation app: hold a shortcut, talk the way you think, let go, and clean, punctuated text is typed where the cursor is. Most users are expected to be Indian, so Hindi and Hinglish matter.

**Engine:** Groq. Whisper `whisper-large-v3-turbo` turns speech into text, then `qwen/qwen3.8-27b` (falling back to `openai/gpt-oss-120b`) cleans it.

**Platforms:**
- **Windows:** Python, a pywebview UI in `ui/`, a native Win32 "pill" above the taskbar, PyInstaller and an Inno Setup installer.
- **Android:** Kotlin and Jetpack Compose, a floating bubble drawn by an accessibility service, plus a backup keyboard.

**Today:** free with each user's own Groq key. **Next:** Sayvra Pro, with no key, a 3-day trial, then $6/month or $49/year.

## 2. Timeline (each commit links to its diff)

| Commit | What it did |
|---|---|
| [`d20a75d`](https://github.com/Mitovoid-AI/sayvra/commit/d20a75d) | Windows app, installer, release workflow and website (first chat) |
| [`5143ad1`](https://github.com/Mitovoid-AI/sayvra/commit/5143ad1) | First Android voice keyboard, APK built in releases |
| [`46ad276`](https://github.com/Mitovoid-AI/sayvra/commit/46ad276) | Numbered lists, dictionary, one global tone, output guards, silence filter, "Listening" pill, 30-day MP3 history with play / retry / show in folder, offline-safe sending (v0.1.7) |
| [`8aa37b3`](https://github.com/Mitovoid-AI/sayvra/commit/8aa37b3) | Writing style by app (AI prompt for IDEs, terminals and AI apps; relaxed WhatsApp style for messengers), `prompts/` folder, Hinglish by default, "Hey Saylo, … mode" and "translate to English", "You can say" hint card, hands-free (double-tap Ctrl + Win) (v0.1.8) |
| [`3980afa`](https://github.com/Mitovoid-AI/sayvra/commit/3980afa) | Chrome extension removed (the user found it unresponsive) (v0.1.9) |
| [`c60593f`](https://github.com/Mitovoid-AI/sayvra/commit/c60593f) | Windows in-app updates: dialog on open (up to 3 times a day), Check for updates, one-click download and silent install (v0.1.10) |
| [`e25f7c3`](https://github.com/Mitovoid-AI/sayvra/commit/e25f7c3) | Android rebuilt: Saylo bubble over any app, Compose onboarding, Home / Dictionary / Style / History, all Windows engine features, in-app APK updates (v0.1.11) |
| [`92c38d9`](https://github.com/Mitovoid-AI/sayvra/commit/92c38d9) | Rename Saylo → Sayvra, bridge release (other chat) (v0.1.12) |
| [`8414f88`](https://github.com/Mitovoid-AI/sayvra/commit/8414f88) | Fixed the hang when no Groq key is set; a built-in key is kept across updates (other chat) (v0.1.13) |
| [`f5a5fc1`](https://github.com/Mitovoid-AI/sayvra/commit/f5a5fc1) | The release workflow skips server-only changes (other chat) |
| [`2a0c8f4`](https://github.com/Mitovoid-AI/sayvra/commit/2a0c8f4) | Pro step 1: Supabase server code, not deployed (other chat); v0.1.14 was cut by accident |
| [`a8c3c34`](https://github.com/Mitovoid-AI/sayvra/commit/a8c3c34) | Style buttons on the pill, sturdier spoken commands, History keeps what was heard, update check fixed (v0.1.15) |
| [`fa5b2e0`](https://github.com/Mitovoid-AI/sayvra/commit/fa5b2e0) | Mic list refreshed (Bluetooth earbuds), a finished setup is never shown again by updates (v0.1.16) |

Releases: [v0.1.11](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.11), [v0.1.12](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.12), [v0.1.13](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.13), [v0.1.15](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.15), [v0.1.16](https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.16) (latest).

## 3. Windows features (what each file does)

**Dictation path:**
- [app.py](https://github.com/Mitovoid-AI/sayvra/blob/main/app.py) handles the hotkey, then records with [recorder.py](https://github.com/Mitovoid-AI/sayvra/blob/main/recorder.py).
- It saves the clip first ([store.py](https://github.com/Mitovoid-AI/sayvra/blob/main/store.py) `add_pending`), then a worker sends it.
- [pipeline.py](https://github.com/Mitovoid-AI/sayvra/blob/main/pipeline.py) `transcribe` passes it to [asr.py](https://github.com/Mitovoid-AI/sayvra/blob/main/asr.py) (Whisper; the language is auto-detected because forcing "en" dropped Hindi), then [context.py](https://github.com/Mitovoid-AI/sayvra/blob/main/context.py) `parse_command`, then [cleaner.py](https://github.com/Mitovoid-AI/sayvra/blob/main/cleaner.py).
- The result is pasted only if the same window is still in front, otherwise put on the clipboard.

**Prompts:** [prompts/](https://github.com/Mitovoid-AI/sayvra/tree/main/prompts) is shared by both apps.
- `base.txt` is the standard cleanup.
- `mode_ai_prompt.txt` turns speech into a goal, then Context / Constraints / Steps, making the speaker's reasoning explicit without adding requirements.
- `mode_whatsapp.txt` is a relaxed style.
- `hinglish.txt`, `translate_english.txt` and the two tone files cover the rest.

**Writing style by app:** `context.py` `detect()` reads the exe name, and in a browser the address bar through UI Automation.

**Spoken commands:** `parse_command` handles "Hey Sayvra, WhatsApp mode / AI prompt mode / email mode / translate to English", anywhere in a dictation.
- "Hey Saylo" still counts.
- Whisper's real mishearings, taken from the user's log, are in `_WAKE`: "Aishello", "Heshhello", "Hey shell", "Shallow", "Hello", and Hindi script ("जेश सावरा, वर्टसेप मोड").
- These only count right before a command.

**The pill:** [pill.py](https://github.com/Mitovoid-AI/sayvra/blob/main/pill.py) is a layered Win32 window drawn with Pillow that never takes focus.
- It shows "Listening · <style>" and a "You can say" card for 2 s.
- **Since v0.1.15** there are four buttons above it while listening: **AI prompt · WhatsApp · Email · English**.
  - Click-through is lifted only while listening; NOACTIVATE keeps the user's app in front.
  - The clicked style is saved with the clip.
  - A spoken command still wins over a click.
  - The plumbing: `app.py` `_pick` / `_style` / `_label`, `store.add_pending(..., translate)`, `pipeline.transcribe(..., translate)`.

**History (`store.py`):**
- Every run keeps the MP3 (30 days), `raw` (exactly what Whisper heard) and `text` (cleaned).
- Since v0.1.15 the UI shows a "Heard:" line ([ui/app.js](https://github.com/Mitovoid-AI/sayvra/blob/main/ui/app.js) `entryHtml`).
- A command said on its own is kept with `note: "only a command"`; silence that Whisper turns into "Thank you." is still dropped.
- Search also matches what was heard. Stats skip command-only runs.

**Hands-free:** double-tap Ctrl + Win locks listening; the next press sends.

**Offline-safe:**
- Clips live in `%APPDATA%\Sayvra\pending\` until sent.
- They're retried with backoff (`RETRY_WAITS`), and after a restart too.

**Mic list (v0.1.16):** PortAudio reads the device list once, and Windows renumbers devices when Bluetooth earbuds connect or drop, so `app.py` `_start_mic` re-reads it in three cases:
- when the saved mic is missing (at most every `MIC_RESCAN_SECONDS` = 10; a read takes about 30 ms);
- after a failed start ("device ID out of range"), followed by one retry;
- when the page's mic dropdown is hovered or focused.

**Updates:** [updates.py](https://github.com/Mitovoid-AI/sayvra/blob/main/updates.py) does the check, the SHA-256-verified download, and the silent install with `/relaunch=1` ([installer.iss](https://github.com/Mitovoid-AI/sayvra/blob/main/installer.iss)).
- **v0.1.12–0.1.14 could never see updates:** they asked GitHub about the old `saylo` repo and didn't follow the 301 redirect. Fixed in v0.1.15.
- Installs on 0.1.14 or older need **one manual install** of 0.1.15 or later.

**Setup stays done (v0.1.16):** `app.py` treats any saved `onboarded` value as finished. A later release must never force the setup again (see section 7).

## 4. Android features

The app is in [android/app/src/main/java/ai/mitovoid/saylo/](https://github.com/Mitovoid-AI/sayvra/tree/main/android/app/src/main/java/ai/mitovoid/saylo).

- **Bubble:**
  - [SayloAccessibility.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/SayloAccessibility.kt) shows the bubble while a text box is focused, never for password fields, and pastes the text in.
  - [Bubble.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Bubble.kt) draws it as a `TYPE_ACCESSIBILITY_OVERLAY`, so no "display over other apps" permission is needed. Hold to talk, or tap for hands-free ✕ / ✓.
- **Engine:**
  - [Dictation.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Dictation.kt) saves first and retries offline.
  - [Groq.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Groq.kt) calls Groq.
  - [Commands.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Commands.kt) is the port of `context.py`. **It still lacks the v0.1.15 additions** ("Aishello", "Hey shell", Hindi script).
  - Prompts are read from `prompts/`, packed into the APK.
- **UI:**
  - [Onboarding.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Onboarding.kt) has twelve screens; the sign-in is a placeholder.
  - [Main.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Main.kt) has the tabs, Settings, and Plans with Pro marked "coming soon".
  - [Updater.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Updater.kt) does in-app APK updates.
- **Not on Android yet:**
  - the style buttons and the "Heard:" line;
  - the "setup stays done" rule: [Store.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/main/java/ai/mitovoid/saylo/Store.kt) still compares `onboarded == ONBOARDING_VERSION`.

## 5. Rename Saylo → Sayvra (other chat, bridge plan)

**Why:** "Saylo" is taken by an AI story app. "Sayvra" was checked: there's no WIPO mark.

**In code:**
- [config.py](https://github.com/Mitovoid-AI/sayvra/blob/main/config.py) moves `%APPDATA%\Saylo` to `%APPDATA%\Sayvra` on first start.
- The installer keeps the same AppId and the `Programs\Saylo` folder, and deletes the old `Saylo.exe`.
- Releases also carry the old file names (`Saylo-Setup.exe`, `saylo-android.apk`) so old updaters still recognise them.

**Kept on purpose:**
- the Android `applicationId ai.mitovoid.saylo`;
- the `SayloAccessibility` class, because renaming it turns off everyone's bubble;
- the `saylo` SharedPreferences;
- the `SAYLO_*` env vars.

**Leftovers:**
- hard-coded `Mitovoid-AI/saylo` URLs in [site/index.html](https://github.com/Mitovoid-AI/sayvra/blob/main/site/index.html) and Android `Updater.kt` / `Main.kt`, which work through GitHub's redirect;
- the old Pages URL `mitovoid-ai.github.io/saylo/` returns 404;
- the local clone's `origin` is still `saylo.git`.

## 6. Sayvra Pro (other chat, not deployed)

**Plan:**
- Free: own key.
- Trial: 3 days, no key, through the server.
- Pro: $6/month or $49/year via **Polar**, a merchant of record; fair use is 4,000 dictations a month.
- Google sign-in via Supabase Auth.

**Server code:** [supabase/](https://github.com/Mitovoid-AI/sayvra/tree/main/supabase).
- A Groq proxy at [groq/index.ts](https://github.com/Mitovoid-AI/sayvra/blob/main/supabase/functions/groq/index.ts).
- Access rules in [rules.ts](https://github.com/Mitovoid-AI/sayvra/blob/main/supabase/functions/_shared/rules.ts).
- Checkout, portal and the Polar webhook.
- Deployed by [server.yml](https://github.com/Mitovoid-AI/sayvra/blob/main/.github/workflows/server.yml) once the secrets exist.
- 12 tests pass in CI; it has never run live.

**Issues:**

| Issue | Step | State |
|---|---|---|
| [#5](https://github.com/Mitovoid-AI/sayvra/issues/5) | Owner setup | blocked on the user |
| [#6](https://github.com/Mitovoid-AI/sayvra/issues/6) | Server | code done, not deployed |
| [#7](https://github.com/Mitovoid-AI/sayvra/issues/7) | Windows | not started |
| [#8](https://github.com/Mitovoid-AI/sayvra/issues/8) | Android | not started |
| [#9](https://github.com/Mitovoid-AI/sayvra/issues/9) | Website and legal | not started |
| [#10](https://github.com/Mitovoid-AI/sayvra/issues/10) | Email sign-in | not started |
| [#11](https://github.com/Mitovoid-AI/sayvra/issues/11) | Launch | not started |

## 7. Decisions the user made

- **Updates must never make anyone redo the setup:** new installs only, plus "Run setup again". This came after the user had to redo it on 2026-11-15.
  - Cause: an old pre-rename Saylo build from the local `dist\` was installed over Sayvra, and it found no data under the old folder name.
  - Code: `app.py` `ONBOARDING_VERSION` comment. Never force a new setup by bumping it.
- **The style buttons went to Windows first; Android "not now"** (2026-12-03).
- **History keeps every run with words;** silence is dropped.
- **English is a pill button,** combinable with any style.
- **Android works through the bubble plus a keyboard backup,** with Wispr-like onboarding but not Wispr branding. Users add their own Groq key; no key is ever built into public builds.
- **Chrome extension:** dropped.
- **Declined:** rotating several Groq accounts' keys or using proxies. That breaks Groq's terms; the legitimate routes are the paid tier or the Pro server.
- **Pro:** Google sign-in + Polar + Supabase, with a 3-day trial (chosen over 2,000 words a week).

## 8. How to release and test

1. **Release:** push to `main`. [release.yml](https://github.com/Mitovoid-AI/sayvra/blob/main/.github/workflows/release.yml) builds the Windows exe and installer and the signed APK, publishes `v0.1.<run number>`, and deploys `site/`.
   - `supabase/**` changes skip it.
   - Put `[skip ci]` in the message for docs-only pushes, or they cut a release.
2. **Test on the user's PC first (when asked):**
   1. Run `$env:SAYLO_VERSION="0.1.<latest>.1"; .\build.ps1`. The version number keeps in-app updates working afterwards.
   2. Quit the running app with `Sayvra.exe --quit`.
   3. Run `Sayvra-Setup.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /relaunch=1`.
   4. Check `%APPDATA%\Sayvra\app.log` for "running <version>".
3. **Android testing:** MuMu Player via adb `127.0.0.1:16384`.
   - Debug builds have a `DebugDictate` receiver that feeds WAV files in, for emulators without a mic: [DebugDictate.kt](https://github.com/Mitovoid-AI/sayvra/blob/main/android/app/src/debug/java/ai/mitovoid/saylo/DebugDictate.kt).

## 9. Open tasks (not started)

1. **Pro #5, only the user can do it:**
   - confirm or create the Supabase project (the old ref didn't resolve in DNS on 2026-12-02);
   - rotate the tokens pasted in the old chat;
   - add the 8 GitHub secrets plus `POLAR_API` with the owner account;
   - Google OAuth.

   Then #6 (deploy and live checks), then #7 Windows sign-in.
2. **Android parity:**
   - the pill buttons;
   - the "Heard:" line;
   - the `Commands.kt` additions;
   - the "setup stays done" rule in `Store.kt`.

   The user said "not now".
3. **Bluetooth earbuds** (HTWS006) take about 730 ms to deliver audio, versus 230 ms for the laptop mic, so the start of each dictation, often "Hey Sayvra", is lost. No options have been proposed yet. Ideas: keep the mic warm (costs music quality, because the earbuds stay in call mode), or signal "ready" once audio flows.
4. **Wrong-language transcripts:** short clips were transcribed as Icelandic on 2026-11-15. Not looked into.
5. **Offered, no answer yet:**
   - delete `dist\Saylo-Setup.exe` and `dist\Saylo.exe` (old local builds);
   - restore the original setup answers (Casual tone, Engineer, YouTube) from `%APPDATA%\Sayvra-old-2026-12-02\profile.json`.
6. **Separate Windows and Android release workflows:** asked on 2026-11-01. Options were split by folder, by branch or by tag; the user interrupted before choosing.
7. **Rename leftovers** (section 5), plus the logo choice, the domains (sayvra.ai / sayvra.app), and the LinkedIn post (don't post until the rename is fully live).
8. **Skills repo PR** [ashutoshroy02/skills-for-agents#1](https://github.com/ashutoshroy02/skills-for-agents/pull/1): open, the user merges it.

## 10. Warnings and working rules

- **GitHub accounts:**
  - gh's active account `ashutoshroy021` is read-only on the repo: it can create issues but not label, assign, set secrets or cancel runs.
  - `git push` works via the PC's stored credential.
  - Switching gh to `ashutoshroy02` was blocked by the permission system; ask the user.
- **Every push to `main` is a release,** unless it touches only `supabase/**` or the message has `[skip ci]`.
- **Local builds embed the `.env` Groq key;** never share them. CI builds carry only `SAYLO_VERSION`.
- **The user's PC state (2026-12-03):**
  - installed v0.1.16 at `%LOCALAPPDATA%\Programs\Saylo\Sayvra.exe`;
  - data in `%APPDATA%\Sayvra` (238 dictations, merged from two folders);
  - the old data is backed up at `%APPDATA%\Sayvra-old-2026-12-02`.
- **PowerShell:**
  - `Start-Process -Wait` on the installer never returns, because it waits for the relaunched app. Use `-PassThru` and poll `HasExited`.
  - `$S` and `$s` are the same variable.
- **MuMu:**
  - airplane mode kills adb; use `cmd connectivity set-package-networking-enabled false <pkg>`;
  - its keyboard hides with a PC keyboard attached (`show_ime_with_hard_keyboard`);
  - `uiautomator dump` fails on animated screens;
  - its microphone gives static, not silence.
- **User's rules (global CLAUDE.md):**
  - Make a TODO list first.
  - Edit, never rewrite.
  - No feature without an explicit yes.
  - Discussion means no file writes.
  - Present options when the user is new to a topic.
  - Clean up temp files.
  - Confirm before anything irreversible.
  - Commit and push only when asked.
  - Never handle secrets in chat.
  - Be brutally honest and skip the filler.
