# Owed

**Track what companies owe you. Chase it in one tap.**

Companies promise vouchers, refunds, compensation and free trials, then quietly don't deliver. Owed keeps every promise in one place, works out when each one is overdue, and drafts the chase message, phone talking points or formal complaint for you.

Built for the Encode Hub Scholars winter cohort (demo day: 3 March 2027).

## What it does

- **Dashboard:** your total owed, with each claim shown as a receipt stamped *Overdue*, *Act soon*, *Chasing*, *Waiting* or *Recovered*.
- **Add a claim:** paste an order email or upload a screenshot. AI pulls out the company, amount, reference and deadline, and you confirm before saving.
- **Rules engine:** works out due dates, for example bundle vouchers within 2 working days of delivery (weekends skipped), refunds in 7 days, and Delay Repay within 28 days of the journey.
- **Chase:** AI drafts an email, a live-chat message or phone talking points. Copy it, send it and log it to build a paper trail.
- **Escalate:** after two chases, Owed drafts a formal complaint asking for a final response and points to the ombudsman or a chargeback.
- **Present mode:** an 8-step presenter guide with a script for live demos.

## Running it

Owed's app logic lives in one file, `index.html`, with a small set of PWA files alongside it so it installs as a proper app.

- **Inside Claude (recommended):** it's published as a Claude artifact, where the AI features (reading emails and screenshots, drafting messages) use Claude through the artifact runtime.
- **Anywhere else:** open `index.html` in a browser or host it on GitHub Pages / any static host. Without the Claude runtime, the app falls back to on-device text reading and built-in message templates, so everything still works for a demo. Screenshot reading needs AI.

Data is stored in your browser's `localStorage`. Tap **Reset** to restore the sample claims.

### Installing on iPhone (Add to Home Screen)

Owed is a PWA (progressive web app), so it installs on iOS like a real app — full-screen, its own icon, works offline — with no App Store needed:

1. Host the folder somewhere served over HTTPS (GitHub Pages works — `git push` and enable Pages, or deploy to any static host). The manifest/service worker require a real origin; `file://` won't install.
2. Open that URL in **Safari** on the iPhone (must be Safari, not Chrome — only Safari can add to the Home Screen).
3. Tap the **Share** icon → **Add to Home Screen** → **Add**.
4. Launch it from the Home Screen icon — it opens full-screen with no browser bar, respects the notch/home-indicator safe areas, and keeps working if you lose signal.

## Project structure

```
index.html              the whole app: markup, styles, rules engine, AI calls, presenter guide
manifest.webmanifest    PWA metadata (name, icons, standalone display) iOS reads on install
sw.js                   service worker: caches the app shell so it works offline once installed
icons/                  home screen icons (apple-touch-icon + manifest icons)
README.md
```

## Roadmap

- [ ] Next.js + database version with user accounts
- [ ] Forward-to-email inbox (e.g. you@owed.app)
- [ ] Gmail / Outlook scanning for promises
- [ ] WhatsApp bot
- [ ] Reminders and push notifications when claims go overdue

## Disclaimer

Owed helps you organise claims and draft messages. It isn't legal or financial advice. The claims in the demo are sample data.
