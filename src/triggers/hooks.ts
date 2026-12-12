import { restHookTrigger } from '../lib/rest-hook';
import {
  listCharges,
  listCheckoutSessions,
  listPayments,
  listRefunds,
  sampleCharge,
  sampleCheckoutSession,
  samplePayment,
  sampleRefund,
  toZapCharge,
  toZapCheckoutSession,
  toZapPayment,
  toZapRefund,
} from '../lib/resources';

/** Instant triggers (REST hooks on HSRCPay webhook events). */

export const paymentSucceeded = restHookTrigger({
  key: 'payment_succeeded',
  noun: 'Payment',
  label: 'Payment Succeeded',
  description: 'Triggers when a payment succeeds.',
  events: ['payment.succeeded'],
  toZap: toZapPayment,
  list: async (z, accountId) => (await listPayments(z, accountId)).filter((p) => p.status === 'SUCCEEDED'),
  sample: samplePayment,
});

export const paymentRefunded = restHookTrigger({
  key: 'payment_refunded',
  noun: 'Payment',
  label: 'Payment Refunded',
  description: 'Triggers when a payment is refunded.',
  events: ['payment.refunded'],
  toZap: toZapPayment,
  list: async (z, accountId) => (await listPayments(z, accountId)).filter((p) => p.status === 'REFUNDED'),
  sample: { ...samplePayment, status: 'REFUNDED' },
});

export const paymentCanceled = restHookTrigger({
  key: 'payment_canceled',
  noun: 'Payment',
  label: 'Payment Canceled',
  description: 'Triggers when a payment is canceled.',
  events: ['payment.canceled'],
  toZap: toZapPayment,
  list: async (z, accountId) => (await listPayments(z, accountId)).filter((p) => p.status === 'CANCELED'),
  sample: { ...samplePayment, status: 'CANCELED' },
});

/** A payment attempt (charge) that failed or was declined by the bank; the payment itself may still be retried. */
export const paymentFailed = restHookTrigger({
  key: 'payment_failed',
  noun: 'Charge',
  label: 'Payment Failed',
  description: 'Triggers when a payment attempt fails or is declined.',
  events: ['charge.failed', 'charge.declined'],
  toZap: toZapCharge,
  list: async (z, accountId) =>
    (await listCharges(z, accountId)).filter((c) => c.status === 'FAILED' || c.status === 'DECLINED'),
  sample: sampleCharge,
});

export const checkoutCompleted = restHookTrigger({
  key: 'checkout_completed',
  noun: 'Checkout Session',
  label: 'Checkout Completed',
  description: 'Triggers when a hosted checkout or payment link payment is completed.',
  events: ['checkout_session.captured'],
  toZap: toZapCheckoutSession,
  list: async (z, accountId) => (await listCheckoutSessions(z, accountId)).filter((s) => s.status === 'COMPLETED'),
  sample: sampleCheckoutSession,
});

export const refundCompleted = restHookTrigger({
  key: 'refund_completed',
  noun: 'Refund',
  label: 'Refund Completed',
  description: 'Triggers when a refund is completed.',
  events: ['refund.completed'],
  toZap: toZapRefund,
  list: async (z, accountId) => (await listRefunds(z, accountId)).filter((r) => r.status === 'COMPLETED'),
  sample: sampleRefund,
});
