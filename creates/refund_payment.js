'use strict';

const { API_URL, unwrap, accountField } = require('../lib/api');

const REASONS = ['CUSTOMER_REQUEST', 'DEFAULT', 'RESTOCK', 'FRAUD', 'OTHER'];

/** Full refund of a payment. */
const perform = async (z, bundle) => {
  const response = await z.request({
    url: `${API_URL}/v1/payments/${encodeURIComponent(bundle.inputData.payment_id)}/refund`,
    method: 'POST',
    params: { account_id: bundle.inputData.account_id },
    body: {
      reason: bundle.inputData.reason || 'CUSTOMER_REQUEST',
      ...(bundle.inputData.reason === 'OTHER' && bundle.inputData.reason_other
        ? { reason_other: bundle.inputData.reason_other }
        : {}),
    },
    skipThrowForStatus: true,
  });
  return unwrap(z, response);
};

module.exports = {
  key: 'refund_payment',
  noun: 'Refund',
  display: { label: 'Refund Payment', description: 'Refunds a payment in full.', important: true },
  operation: {
    inputFields: [
      accountField,
      { key: 'payment_id', label: 'Payment ID', required: true, helpText: 'The payment to refund, e.g. pay_...' },
      { key: 'reason', label: 'Reason', choices: REASONS, default: 'CUSTOMER_REQUEST' },
      { key: 'reason_other', label: 'Other Reason', helpText: 'Used when Reason is OTHER.' },
    ],
    perform,
    sample: { object: 'payment', id: 'pay_sample', status: 'REFUNDED', amount: '14990', currency: 'TRY' },
  },
};
