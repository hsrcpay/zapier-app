'use strict';

const { paymentHookTrigger } = require('../lib/payment-hook');

module.exports = paymentHookTrigger({
  key: 'payment_succeeded',
  event: 'payment.succeeded',
  status: 'SUCCEEDED',
  label: 'Payment Succeeded',
  description: 'Triggers when a payment succeeds.',
});
