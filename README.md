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

Owed is a single self-contained file: `index.html`.

- **Inside Claude (recommended):** it's published as a Claude artifact, where the AI features (reading emails and screenshots, drafting messages) use Claude through the artifact runtime.
- **Anywhere else:** open `index.html` in a browser or host it on GitHub Pages. Without the Claude runtime, the app falls back to on-device text reading and built-in message templates, so everything still works for a demo. Screenshot reading needs AI.

Data is stored in your browser's `localStorage`. Tap **Reset** to restore the sample claims.

## Project structure

```
index.html   the whole app: markup, styles, rules engine, AI calls, presenter guide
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
