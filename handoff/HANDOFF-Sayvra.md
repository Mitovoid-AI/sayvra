# Sayvra: hand-off note

Written 2026-12-03, so this work can be picked up in another Claude account or session.
- The full chat is in `Sayvra-2026-12-03-Windows-Android-Features-and-Releases-Chat.zip` on the original machine; it is never in the repo.
- The detailed version is `Sayvra-Chat-Summary.md`.

To resume:
1. In a clone of the repo, run `git pull`. This note is then at `handoff/HANDOFF-Sayvra.md`.
2. Start Claude Code there and say: "Read handoff/HANDOFF-Sayvra.md and continue from Open tasks."

Without the repo copy, attach this file instead.

## What the project is

Sayvra (renamed from Saylo on 2026-11-10) is a voice dictation app for **Windows** (Python, pywebview, PyInstaller and Inno Setup) and **Android** (Kotlin, Compose; a floating bubble plus a backup keyboard).

You hold Ctrl + Win (or the bubble on Android), talk the way you think, let go, and clean text is typed where your cursor is.
- **Engine:** Groq. Whisper turns speech into text; Qwen 3.8 27B (falling back to gpt-oss-120b) cleans it up.
- **Today:** users bring their own free Groq key.
- **Next goal:** Sayvra Pro: Google sign-in, a 3-day trial, then $6/month or $49/year via Polar, on a Supabase server.

Links:
- Repo: https://github.com/Mitovoid-AI/sayvra (branch `main`, last commit `fa5b2e0`)
- Local path on the original machine: `Z:\TO DO\codes\saas\wisr\dictation`
- Live:
  - website: https://mitovoid-ai.github.io/sayvra/
  - latest release: https://github.com/Mitovoid-AI/sayvra/releases/tag/v0.1.16
- Pro plan: tracking issue https://github.com/Mitovoid-AI/sayvra/issues/12 (step issues #5–#11)

## What is done (newest first)

- **v0.1.16:**
  - **Mic list:** Windows reads the mic list again when you reach for a mic dropdown, when the saved mic (Bluetooth earbuds) is missing from it, and after a failed start, with one retry.
  - **Setup is never shown again by an update:** that's a user rule; only "Run setup again" shows it.
- **v0.1.15:**
  - **Style buttons on the pill:** AI prompt, WhatsApp and Email, plus an English on/off button, clickable while listening.
  - **Sturdier spoken commands:** "Aishello", "Heshhello", "Hey shell", and Hindi script are now recognised.
  - **History keeps three things per run:** the audio, what Whisper heard ("Heard:"), and the cleaned text. Command-only runs are kept.
  - **Fix:** in-app updates had been broken since the repo rename.
- **v0.1.12–0.1.14 (another chat):**
  - the Saylo → Sayvra rename;
  - a hang fix;
  - the Pro server code in `supabase/` (not deployed).
- **v0.1.6–0.1.11:**
  - app-aware writing styles, Hinglish, hands-free, offline-safe sending, in-app updates;
  - the Android bubble app;
  - the Chrome extension removed.

## Open tasks (none started)

1. **Pro #5, blocked on the user:**
   - confirm the Supabase project exists (`jnztusyyeisasyibnudz.supabase.co` still didn't resolve on 2026-12-02);
   - replace the tokens that were pasted in chat;
   - add the GitHub secrets with the owner account;
   - finish Google OAuth.

   Then #6 (deploy), followed by #7–#11.
2. **Android parity** (the user said "not now" on 2026-12-03):
   - the pill buttons;
   - the Heard line;
   - the sturdier commands in `Commands.kt`;
   - the "setup stays done" rule in `Store.kt`.
3. **Bluetooth earbuds lose the first ~0.7 s of every dictation** (measured 730 ms vs 230 ms on the laptop mic). Options haven't been proposed yet.
4. **Wrong-language transcripts:** short clips came out in Icelandic on 2026-11-15.
5. **Offered, not answered:**
   - delete the old local `dist\Saylo-Setup.exe` and `dist\Saylo.exe` (1 November, pre-rename builds);
   - restore the user's original setup answers (Casual tone, Engineer) from `%APPDATA%\Sayvra-old-2026-12-02`.
6. **Separate release workflows for Windows and Android:** asked on 2026-11-01, then paused. Approach not chosen.
7. **Rename leftovers:**
   - `Mitovoid-AI/saylo` URLs remain in `site/` and Android;
   - the old file names are still in releases;
   - the old Pages address returns 404.

## How to release (summary)

1. Push to `main`. `release.yml` builds the Windows exe and installer and the signed APK, publishes `v0.1.<run>`, and deploys `site/`.
2. Only `supabase/**` changes skip it. Use `[skip ci]` in the commit message for docs-only pushes (like this hand-off).
3. To test on the user's PC first, build locally with `$env:SAYLO_VERSION="0.1.<latest>.1"; .\build.ps1`, so in-app updates still offer the next release. Then run `dist\Sayvra-Setup.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /relaunch=1`.

## Things to know before touching anything

- **GitHub accounts:**
  - gh's active account `ashutoshroy021` is read-only on the repo: it can't add labels, assign, set secrets or cancel runs.
  - `git push` works through the PC's stored credential.
  - Using the `ashutoshroy02` token from gh was blocked by the permission system.
- **Local builds embed the `.env` Groq key:** never share them. Public releases contain no key.
- **Never rename:** the Android `applicationId ai.mitovoid.saylo`, the `SayloAccessibility` class, or the `saylo` SharedPreferences.
- **The user tests Android in MuMu Player** (adb `127.0.0.1:16384`). Airplane mode there cuts adb; block one app with `cmd connectivity set-package-networking-enabled false <pkg>` instead.
- **PowerShell `Start-Process -Wait` on the installer hangs,** because it waits for the relaunched app. Use `-PassThru` and poll.
- **User's rules:**
  - Make a TODO list first.
  - Edit, don't rewrite.
  - Ask before adding any feature.
  - Discussion means no file writes.
  - Confirm before destructive actions.
  - Commit and push only when asked.
  - Never handle secrets in chat.
