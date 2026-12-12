'use strict';

const { paymentHookTrigger } = require('../lib/payment-hook');

module.exports = paymentHookTrigger({
  key: 'payment_refunded',
  event: 'payment.refunded',
  status: 'REFUNDED',
  label: 'Payment Refunded',
  description: 'Triggers when a payment is refunded.',
});
