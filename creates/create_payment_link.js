'use strict';

const { API_URL, CURRENCIES, paymentLinkUrl, toMajor, toMinor, unwrap, accountField } = require('../lib/api');

/** A fixed-amount payment link; the answer carries `url`, the page to send the payer to. */
const perform = async (z, bundle) => {
  const response = await z.request({
    url: `${API_URL}/v1/payment-links/`,
    method: 'POST',
    params: { account_id: bundle.inputData.account_id },
    body: {
      name: bundle.inputData.name,
      currency: bundle.inputData.currency,
      amount_mode: 'FIXED',
      fixed_amount: toMinor(bundle.inputData.amount),
      collect_address: 'NONE',
      collect_phone: false,
      after_completion_type: 'HOSTED_PAGE',
    },
    skipThrowForStatus: true,
  });
  const link = unwrap(z, response);
  return { ...link, url: paymentLinkUrl(link.id), fixed_amount_major: toMajor(link.fixed_amount) };
};

module.exports = {
  key: 'create_payment_link',
  noun: 'Payment Link',
  display: {
    label: 'Create Payment Link',
    description: 'Creates a fixed-amount payment link and returns its URL.',
    important: true,
  },
  operation: {
    inputFields: [
      accountField,
      { key: 'name', label: 'Name', required: true, helpText: 'Shown to the payer, e.g. "Order #1001".' },
      { key: 'amount', label: 'Amount', type: 'number', required: true, helpText: 'In major units, e.g. 149.90.' },
      { key: 'currency', label: 'Currency', required: true, choices: CURRENCIES, default: 'TRY' },
    ],
    perform,
    sample: {
      object: 'payment_link',
      id: 'plink_sample',
      account_id: 'acct_sample',
      name: 'Order #1001',
      status: 'ACTIVE',
      currency: 'TRY',
      amount_mode: 'FIXED',
      fixed_amount: 14990,
      fixed_amount_major: 149.9,
      url: paymentLinkUrl('plink_sample'),
      created_at: '2026-12-12T12:00:00.000Z',
    },
  },
};
