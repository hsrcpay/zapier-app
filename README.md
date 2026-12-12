# HSRCPay for Zapier

Zapier Platform CLI integration for [HSRCPay](https://hsrcpay.com).

## What it does

| Kind | Key | What |
|---|---|---|
| Trigger | `payment_succeeded` | A payment succeeds (REST hook on `payment.succeeded`) |
| Trigger | `payment_refunded` | A payment is refunded (REST hook on `payment.refunded`) |
| Action | `create_payment_link` | Creates a fixed-amount payment link and returns its `url` |
| Action | `refund_payment` | Refunds a payment in full |

Triggers are REST hooks: turning a Zap on creates a webhook endpoint on the chosen HSRCPay account
(`POST /v1/webhooks`), turning it off deletes it. Users never create webhooks by hand.

## Authentication

OAuth 2 authorization code with PKCE (S256), client id `hsrcpay_zapier`. HSRCPay treats Zapier as a public client:
no client secret is used. The consent screen is `https://dashboard.hsrcpay.com/oauth/authorize`, the token endpoint
`https://api.hsrcpay.com/v1/oauth/token`, the connection test `GET /v1/oauth/me`. Access tokens live 15 minutes and
are refreshed automatically.

## Develop and release

```bash
npm install -g zapier-platform-cli
npm install
zapier-platform login
zapier-platform link            # pick "HSRCPay" (App253156)
zapier-platform env:set 1.0.1 CLIENT_ID=hsrcpay_zapier CLIENT_SECRET=unused
zapier-platform validate
zapier-platform push
```

Amounts are minor units in the API; the actions take major units (`149.90`) and Zap fields add `amount_major`.
