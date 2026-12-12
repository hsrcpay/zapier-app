'use strict';

/** HSRCPay API origin. Every response is the standard envelope: `{ success, message, data }`. */
const API_URL = 'https://api.hsrcpay.com';

/** Public page of a payment link (what the payer opens). */
const paymentLinkUrl = (id) => `${API_URL}/pml/${encodeURIComponent(id)}`;

/** Currencies the payment link API accepts; all use 2 decimals. */
const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'];

/** Major units (e.g. 149.90) to minor units (14990), the unit every HSRCPay amount uses. */
const toMinor = (amount) => Math.round(Number(amount) * 100);

/** Minor units (string or number) to major units, for readable Zap fields. */
const toMajor = (minor) => Number(minor) / 100;

/** The `data` of a successful envelope; throws the API's own message otherwise. */
const unwrap = (z, response) => {
  const body = response.data;
  if (response.status >= 400 || !body || body.success === false) {
    const message = (body && (body.message || (body.error && body.error.message))) || `HTTP ${response.status}`;
    throw new z.errors.Error(message, 'HsrcpayError', response.status);
  }
  return body.data;
};

/** Account picker shared by every trigger and action: the accounts this connection reaches. */
const accountField = {
  key: 'account_id',
  label: 'Account',
  required: true,
  dynamic: 'account_list.account_id.account_id',
  helpText: 'The HSRCPay account to use. Only accounts you approved when connecting are listed.',
};

module.exports = { API_URL, paymentLinkUrl, CURRENCIES, toMinor, toMajor, unwrap, accountField };
