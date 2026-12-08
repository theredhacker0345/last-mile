<div align="center">

<img src="docs/logo.svg" alt="Last Mile logo" width="84" height="84" />

# Last Mile

### The Ramadan Rescue Desk for All-or-Nothing campaigns

**All-or-Nothing campaigns fail silently. Last Mile makes the final gap visible, and winnable.**

[Live app](https://Last-mile-Buildathon.replit.app) · [Buildathon 2026](https://portal.buildgood.dev/ramadan-buildathon-2026) · [How it works](#how-it-works) · [Sponsor APIs](#sponsor-api-integrations) · [Run locally](#getting-started) · [API reference](#api-reference)

Built for the **[BuildGood Ramadan Buildathon 2026](https://portal.buildgood.dev/ramadan-buildathon-2026)**, Social Good track.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-174f3b) ![React](https://img.shields.io/badge/React-19-174f3b) ![Express](https://img.shields.io/badge/Express-5-174f3b) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-174f3b) ![License](https://img.shields.io/badge/license-MIT-c98a1d)

<br />

### Watch Last Mile in action

<video controls playsinline preload="metadata" width="100%">
  <source src="https://raw.githubusercontent.com/theredhacker0345/last-mile/main/docs/last-mile-explainer.mp4" type="video/mp4" />
  Your browser does not support embedded video. <a href="https://raw.githubusercontent.com/theredhacker0345/last-mile/main/docs/last-mile-explainer.mp4">Watch the Last Mile overview</a>.
</video>

*A 10-second overview of how Last Mile turns a campaign's final funding gap into a community rescue.*

</div>

---

## The problem

On All-or-Nothing crowdfunding, a campaign that ends at 94% raises **nothing**. Every pledge is refunded, and the well is never dug, the iftar kitchen never opens, the dialysis van never runs.

These campaigns rarely fail for lack of goodwill. They fail because nobody can *see* them. A campaign at 91% with 13 hours left looks the same in a feed as one that just launched. Donors who would gladly close a $380 gap never learn it exists, and a $380 gap feels like one person's burden rather than a group's.

## The solution

Last Mile is a rescue desk that does three things:

1. **Finds them.** The **Rescue Radar** scans for All-or-Nothing campaigns stuck between 75% and 95% funded and ranks them by how close they are to total loss.
2. **Splits the gap.** Each campaign's remaining amount is divided into a grid of fixed-price **squad seats** (for example 19 seats × $20), so a group can close it together. One donor can also take the whole gap with **Solo Finisher**.
3. **Builds trust.** Every Zakat-eligible campaign links to a **Zakat Eligibility Proof** drawn from classical fiqh texts, and every payment produces a verifiable receipt.

When the bar crosses 100%, the funds unlock and the campaign gets a shareable **Rescued** certificate.

### Rescue Radar

![Rescue Radar](docs/screenshots/rescue-radar.jpg)

*Rescue Radar (`/`): ranks All-or-Nothing campaigns stuck between 75% and 95% funded by urgency, remaining gap, and seat split, with live sponsor API status pills.*

### Squad Close Room

![Rescue Room](docs/screenshots/rescue-room.jpg)

*Squad Close Room (`/rescue/:id`): precision deadline countdown, 100% unlock progress rail, interactive squad seat grid, live du'a activity feed, and Judge Demo Controls.*

## How it works

```
 Rescue Radar              Rescue Room                      Rescued
 ─────────────             ───────────────────────          ─────────────────
 Near-goal campaigns  ──▶  Countdown to deadline      ──▶   100% certificate
 ranked by urgency         Progress rail + unlock mark      Transaction receipt
 Live impact metrics       Squad seat grid                  Share link
 Rescue Pool sponsor       Solo Finisher                    Du'a wall
                           Zakat proof drawer
                           Live activity feed
```

| Feature | What it does |
| --- | --- |
| **Rescue Radar** | Ranks near-goal campaigns by risk (Critical under 12 hours, High under 48 hours or below 85%). Refreshes every 15 seconds. Shows campaigns rescued, dollars unlocked, seats claimed and Rescue Pool balance. |
| **Squad Close** | A seat grid sized to the remaining gap. Pick up to 5 seats, add an optional name and du'a, or give anonymously. Seats update live every 10 seconds. |
| **Solo Finisher** | Covers the entire remaining gap in one checkout. |
| **Rescue Pool** | A shared pool sponsors can top up, intended to cover final gaps only on campaigns that can reach 100%. |
| **Zakat Eligibility Proof** | Retrieves Arabic source passages from the Shamela corpus via Qaf, with book, author, volume and page. Fallback content is labeled and never invents page numbers. |
| **PayGood checkout** | Sandbox payments with a real transaction ID (`PG-SBX-...`) on every receipt. |
| **Rescued certificate** | A receipt page with every contribution, transaction reference and a copyable share link. |
| **Judge Demo Controls** | Add a friend's claim, fill to 95%, or reset a campaign, so the full flow can be shown in under a minute. |

## Sponsor API integrations

Last Mile uses all three buildathon sponsor APIs, server-side only. Each one has a labeled fallback, so the app never shows a blank screen or fake data presented as real.

| Sponsor | Used for | Implementation | Fallback |
| --- | --- | --- | --- |
| **LaunchGood** | Live campaign discovery | OAuth 2.0 client credentials. The token is cached and refreshed 60 seconds before its 15-minute expiry. Pages through `meta.hasMore`, honors `429 Retry-After`, filters to 75–95% funded. | If credentials are missing, the API is unreachable, or it returns fewer than 4 near-goal campaigns, the app serves a clearly badged **Demo Dataset**. |
| **PayGood** | Seat, Solo Finisher and Rescue Pool payments | Sandbox API with Bearer auth and an `Idempotency-Key` on every POST. | Local sandbox receipt, labeled as such. |
| **Qaf** | Zakat eligibility evidence | Live search of the Shamela classical fiqh corpus. | An illustrative principle summary marked "Illustrative", with no volume or page number. |

The status strip at the top of every page shows the real state of each integration (for example `LaunchGood · OAuth Ready · Demo Fallback`, `PayGood · Sandbox API Live`, `Qaf API · Live Shamela`).

### Live mode honesty

When LaunchGood data is live, donations happen **on LaunchGood**, not in Last Mile. Pledges recorded in Last Mile are labeled **Self-Reported Squad Progress**, LaunchGood donors marked anonymous always appear as "Anonymous", and undisclosed amounts are never shown.

## Architecture

```
┌──────────────────────────────┐        ┌───────────────────────────────────┐
│ artifacts/last-mile          │  HTTP  │ artifacts/api-server              │
│ React 19 + Vite + Tailwind 4 │ ─────▶ │ Express 5                         │
│ wouter · TanStack Query      │  /api  │ Rate limiting · security headers  │
│ Framer Motion                │        │ Server-side pricing + validation  │
└──────────────────────────────┘        └──────┬──────────────┬─────────────┘
              ▲                                │              │
              │ generated hooks                │ Drizzle      │ fetch
┌─────────────┴────────────────┐        ┌──────▼──────┐  ┌────▼──────────────┐
│ lib/api-spec  (OpenAPI 3)    │        │ PostgreSQL  │  │ LaunchGood OAuth  │
│ lib/api-client-react (Orval) │        │ campaigns   │  │ PayGood Sandbox   │
│ lib/api-zod  (Zod schemas)   │        │ seat_claims │  │ Qaf / Shamela     │
└──────────────────────────────┘        └─────────────┘  └───────────────────┘
```

The API is **contract-first**: `lib/api-spec/openapi.yaml` is the single source of truth. Orval generates both the React Query hooks used by the frontend and the Zod schemas used to validate requests on the server, so the two cannot drift apart.

### Repository layout

```
artifacts/
  api-server/          Express API
    src/routes/        /radar, /campaigns, /rescue-pool, /paygood
    src/lib/           sponsor clients, campaign service, demo seed
    src/middlewares/   POST rate limiter
  last-mile/           Web app
    src/pages/         radar, rescue, rescued, legal pages, 404
    src/components/lm/ design-system primitives, dialogs, footer
    public/            robots.txt, sitemap.xml, llms.txt
lib/
  api-spec/            OpenAPI spec (source of truth)
  api-client-react/    generated React Query hooks
  api-zod/             generated Zod schemas
  db/                  Drizzle schema (campaigns, seat_claims)
```

## Security and trust

- **Secrets stay on the server.** Sponsor credentials are read from environment variables and are never logged, returned or bundled into the client.
- **Prices are computed on the server.** A seat charge is always `seats × seatPrice` from the database. Amounts sent by the browser are ignored.
- **Input is validated and capped.** Names are limited to 40 characters, du'a messages to 140, seats to 5 per claim, and Rescue Pool amounts to whole dollars.
- **POST routes are rate limited** to 15 requests per minute per IP, tracked in memory only.
- **Security headers** include `X-Frame-Options: DENY`, `nosniff` and a strict referrer policy. CORS can be locked down with `CORS_ALLOWED_ORIGINS`.
- **Scans:** the SAST and secret scans found no issues. The dependency audit reports one moderate, build-time-only advisory.

## Accessibility and SEO

- Skip link, landmark regions, labeled dialogs with focus trapping and Escape to close, 44px touch targets, visible focus rings, `prefers-reduced-motion` support and WCAG AA contrast.
- Seats announce their state to screen readers, and funding bars use progressbar semantics.
- Per-route titles, descriptions, canonical URLs and Open Graph tags, plus JSON-LD (Organization, WebSite, WebApplication, FAQPage), `sitemap.xml`, `robots.txt` and `llms.txt` for AI search engines.

## Getting started

### Prerequisites

- Node.js 24
- pnpm 10
- PostgreSQL

### Install and run

```bash
pnpm install

# Configure environment (see below)
cp .env.example .env

# Create the database tables
pnpm --filter @workspace/db run push

# Start the API and the web app
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/last-mile run dev
```

Demo campaigns are seeded automatically on first start. On Replit, both services start from their workflows and no manual setup is needed.

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `LAUNCHGOOD_CLIENT_ID` / `LAUNCHGOOD_CLIENT_SECRET` | No | Live campaign data |
| `LAUNCHGOOD_API_BASE_URL` | No | Defaults to `https://api.launchgood.com/v4` |
| `PAYGOOD_API_KEY` / `PAYGOOD_MERCHANT_ID` | No | Sandbox payments |
| `PAYGOOD_API_BASE_URL` | No | Defaults to `https://api-sandbox.paygood.co` |
| `QAF_API_KEY` | No | Live Shamela citations |
| `QAF_API_BASE_URL` | No | Defaults to `https://api.qaf.ai/v1` |
| `CORS_ALLOWED_ORIGINS` | No | Comma-separated list of allowed origins in production |

Every sponsor variable is optional. Without them, Last Mile runs fully in Demo Mode.

### Useful commands

| Command | What it does |
| --- | --- |
| `pnpm run typecheck` | Typecheck every package |
| `pnpm run build` | Typecheck and build everything |
| `pnpm --filter @workspace/api-spec run codegen` | Regenerate hooks and Zod schemas after editing the OpenAPI spec |
| `pnpm --filter @workspace/db run push` | Apply schema changes to the development database |

## API reference

All routes are served under `/api`.

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/healthz` | Health check |
| `GET` | `/radar` | Ranked near-goal campaigns, impact metrics and integration status |
| `GET` | `/campaigns/{id}` | Campaign detail with seat grid and activity feed |
| `POST` | `/campaigns/{id}/claim` | Claim 1–5 squad seats |
| `POST` | `/campaigns/{id}/solo-finish` | Cover the entire remaining gap |
| `GET` | `/campaigns/{id}/zakat-proof` | Zakat eligibility citations from Qaf |
| `GET` | `/campaigns/{id}/receipt` | Rescue receipt and contribution ledger |
| `POST` | `/campaigns/{id}/demo-action` | `add_friend_claim`, `fill_to_95` or `reset_campaign` |
| `POST` | `/rescue-pool/sponsor` | Contribute to the Rescue Pool |
| `POST` | `/paygood/checkout` | Create a PayGood sandbox checkout |

The full schema is in [`lib/api-spec/openapi.yaml`](lib/api-spec/openapi.yaml).

## Two-minute demo for judges

1. Open the [Rescue Radar](https://Last-mile-Buildathon.replit.app). Check the status strip to see which sponsor APIs are live.
2. Click **Zakat-Verified** on any campaign to see the Qaf citations from Shamela.
3. Open **Clean Solar Water Well — Thar Desert** and select a few seats.
4. Pay with the PayGood sandbox card and watch the seats turn green and the activity feed update.
5. Use **Judge Demo Controls → Fill to 95%**, then **Solo Finisher** to close the gap.
6. You land on the **Rescued** certificate with the full transaction ledger. Use **Reset Campaign** to run it again.

## Important notes

- **Not a fatwa.** Zakat information is evidence for review, not a religious ruling. Consult a qualified scholar about your own obligations.
- **No real money moves.** PayGood runs in sandbox mode and the demo dataset is illustrative.
- **Independent project.** Last Mile is not operated or endorsed by LaunchGood, PayGood or Qaf.

See the in-app [Privacy Policy](https://Last-mile-Buildathon.replit.app/privacy), [Terms of Use](https://Last-mile-Buildathon.replit.app/terms), [Disclaimers](https://Last-mile-Buildathon.replit.app/disclaimer) and [Accessibility Statement](https://Last-mile-Buildathon.replit.app/accessibility).

## Roadmap

- Real LaunchGood donations through deep links with confirmed-donation webhooks
- Live PayGood payments once out of sandbox
- Notifications when a followed campaign enters the critical window
- Database-level unique constraint and transaction for concurrent seat claims
- Arabic, Urdu, Malay and Bahasa interface translations

## License

[MIT](LICENSE)

<div align="center">

*Every campaign that reaches 100% is a promise kept.*

</div>
