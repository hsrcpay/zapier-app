import { paymentHookTrigger } from '../lib/payment-hook';

export const paymentRefunded = paymentHookTrigger({
  key: 'payment_refunded',
  event: 'payment.refunded',
  status: 'REFUNDED',
  label: 'Payment Refunded',
  description: 'Triggers when a payment is refunded.',
});
