# HSRCPay for Zapier

Zapier Platform CLI integration for [HSRCPay](https://hsrcpay.com), written in TypeScript and built with Bun.

## What it does

| Kind | Key | What |
|---|---|---|
| Trigger (instant) | `payment_succeeded` | A payment succeeds (`payment.succeeded`) |
| Trigger (instant) | `payment_failed` | A payment attempt fails or is declined (`charge.failed`, `charge.declined`) |
| Trigger (instant) | `payment_refunded` | A payment is refunded (`payment.refunded`) |
| Trigger (instant) | `payment_canceled` | A payment is canceled (`payment.canceled`) |
| Trigger (instant) | `checkout_completed` | A hosted checkout or payment link is paid (`checkout_session.captured`) |
| Trigger (instant) | `refund_completed` | A refund completes (`refund.completed`) |
| Trigger (polling) | `new_customer` | A customer is created |
| Action | `create_payment_link` | Creates a fixed-amount payment link and returns its `url` |
| Action | `create_checkout_session` | Creates a hosted checkout and returns its `checkout_url` |
| Action | `create_customer` | Creates a customer |
| Action | `refund_payment` | Refunds a payment in full |
| Search | `find_payment` | Finds a payment by id |
| Search | `find_customer` | Finds a customer by email or external reference (also "Find or Create Customer") |

Triggers are REST hooks: turning a Zap on creates a webhook endpoint on the chosen HSRCPay account
(`POST /v1/webhooks`), turning it off deletes it. Users never create webhooks by hand. Every trigger and action has an
account dropdown fed by `GET /v1/oauth/me`; payment and customer fields have dropdowns of recent records.

## Authentication

OAuth 2 authorization code with PKCE (S256), client id `hsrcpay_zapier` (fixed in `src/authentication.ts`, no environment variables). HSRCPay treats Zapier as a public client:
no client secret is used. Consent: `https://dashboard.hsrcpay.com/oauth/authorize`; token:
`https://api.hsrcpay.com/v1/oauth/token`; connection test: `GET /v1/oauth/me`. Access tokens live 15 minutes and are
refreshed automatically on a 401.

## Layout

- `src/index.ts`: app definition, bearer header, refresh on 401.
- `src/authentication.ts`: OAuth 2 + PKCE.
- `src/triggers/hooks.ts`: instant triggers, built by `src/lib/rest-hook.ts`; `src/triggers/polling.ts`: polling and
  hidden dropdown triggers.
- `src/creates/`, `src/searches/`: one file per action and search.
- `src/lib/types.ts`: HSRCPay API types; `src/lib/api.ts`: the envelope-aware request helper and shared fields;
  `src/lib/resources.ts`: list calls, Zap field shapes and samples.
- `index.js`: what Zapier loads; it re-exports `dist/index.js`, which `bun run build` produces.

## Develop and release

Bun only; the Zapier CLI is a dev dependency.

```bash
bun install
bun run typecheck && bun run build
bun run zapier login
bun run zapier link                     # pick "HSRCPay" (App253156)
bun run validate
bun run push                            # runs `_zapier-build` (typecheck + build) first
```

Amounts are minor units in the API; the actions take major units (`149.90`) and Zap fields add `amount_major` /
`fixed_amount_major`.
