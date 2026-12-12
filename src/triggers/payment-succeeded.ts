import { paymentHookTrigger } from '../lib/payment-hook';

export const paymentSucceeded = paymentHookTrigger({
  key: 'payment_succeeded',
  event: 'payment.succeeded',
  status: 'SUCCEEDED',
  label: 'Payment Succeeded',
  description: 'Triggers when a payment succeeds.',
});
