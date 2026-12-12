'use strict';

const { API_URL, toMajor, unwrap, accountField } = require('./api');

/** A payment as Zap fields: the webhook/API object plus the amount in major units. */
const toZapPayment = (payment) => ({ ...payment, amount_major: toMajor(payment.amount) });

const samplePayment = toZapPayment({
  object: 'payment',
  id: 'pay_sample',
  account_id: 'acct_sample',
  customer_id: 'cus_sample',
  checkout_session_id: null,
  status: 'SUCCEEDED',
  amount: '14990',
  currency: 'TRY',
  installments: null,
  metadata: { order_id: '1001' },
  created_at: '2026-12-12T12:00:00.000Z',
  updated_at: '2026-12-12T12:00:05.000Z',
});

/**
 * A REST hook trigger on one payment event. Turning the Zap on creates a webhook endpoint on the chosen account that
 * points at the Zap; turning it off deletes it. The user never creates webhooks by hand.
 */
const paymentHookTrigger = ({ key, event, status, label, description }) => {
  const subscribe = async (z, bundle) => {
    const response = await z.request({
      url: `${API_URL}/v1/webhooks/`,
      method: 'POST',
      params: { account_id: bundle.inputData.account_id },
      body: { endpoint: bundle.targetUrl, enabled_events: [event] },
      skipThrowForStatus: true,
    });
    const webhook = unwrap(z, response);
    return { id: webhook.id, account_id: bundle.inputData.account_id };
  };

  const unsubscribe = async (z, bundle) => {
    const response = await z.request({
      url: `${API_URL}/v1/webhooks/${encodeURIComponent(bundle.subscribeData.id)}`,
      method: 'DELETE',
      params: { account_id: bundle.subscribeData.account_id },
      skipThrowForStatus: true,
    });
    // Already gone (deleted in the dashboard) is fine.
    if (response.status === 404) return {};
    return unwrap(z, response) || {};
  };

  /** Delivery body: `{ id, event, createdAt, sandboxMode, data: { object: <payment> } }`. */
  const perform = async (z, bundle) => {
    const body = bundle.cleanedRequest || {};
    const payment = body.data && body.data.object;
    if (body.event !== event || !payment) return [];
    return [toZapPayment(payment)];
  };

  /** Recent payments in that status, so the Zap editor has real samples. */
  const performList = async (z, bundle) => {
    const response = await z.request({
      url: `${API_URL}/v1/payments/`,
      params: { account_id: bundle.inputData.account_id, limit: 25 },
      skipThrowForStatus: true,
    });
    const payments = unwrap(z, response) || [];
    return payments.filter((payment) => payment.status === status).slice(0, 3).map(toZapPayment);
  };

  return {
    key,
    noun: 'Payment',
    display: { label, description, important: true },
    operation: {
      type: 'hook',
      inputFields: [accountField],
      performSubscribe: subscribe,
      performUnsubscribe: unsubscribe,
      perform,
      performList,
      sample: { ...samplePayment, status },
    },
  };
};

module.exports = { paymentHookTrigger };
