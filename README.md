# HSRCPay for Zapier

Zapier Platform CLI integration for [HSRCPay](https://hsrcpay.com), written in TypeScript and built with Bun.

## What it does

| Kind | Key | What |
|---|---|---|
| Trigger | `payment_succeeded` | A payment succeeds (REST hook on `payment.succeeded`) |
| Trigger | `payment_refunded` | A payment is refunded (REST hook on `payment.refunded`) |
| Action | `create_payment_link` | Creates a fixed-amount payment link and returns its `url` |
| Action | `refund_payment` | Refunds a payment in full |

Triggers are REST hooks: turning a Zap on creates a webhook endpoint on the chosen HSRCPay account
(`POST /v1/webhooks`), turning it off deletes it. Users never create webhooks by hand. Every trigger and action has an
account dropdown fed by `GET /v1/oauth/me`.

## Authentication

OAuth 2 authorization code with PKCE (S256), client id `hsrcpay_zapier`. HSRCPay treats Zapier as a public client:
no client secret is used. Consent: `https://dashboard.hsrcpay.com/oauth/authorize`; token:
`https://api.hsrcpay.com/v1/oauth/token`; connection test: `GET /v1/oauth/me`. Access tokens live 15 minutes and are
refreshed automatically on a 401.

## Layout

- `src/index.ts`: app definition, bearer header, refresh on 401.
- `src/authentication.ts`: OAuth 2 + PKCE.
- `src/triggers/`, `src/creates/`: one file per trigger and action; `src/lib/payment-hook.ts` builds the REST hook
  triggers.
- `src/lib/types.ts`: HSRCPay API types; `src/lib/api.ts`: the envelope-aware request helper.
- `index.js`: what Zapier loads; it re-exports `dist/index.js`, which `bun run build` produces.

## Develop and release

Bun only; the Zapier CLI is a dev dependency.

```bash
bun install
bun run typecheck && bun run build
bun run zapier login
bun run zapier link                     # pick "HSRCPay" (App253156)
bun run zapier env:set 1.0.1 CLIENT_ID=hsrcpay_zapier CLIENT_SECRET=unused
bun run validate
bun run push                            # runs `_zapier-build` (typecheck + build) first
```

Amounts are minor units in the API; the actions take major units (`149.90`) and Zap fields add `amount_major` /
`fixed_amount_major`.
