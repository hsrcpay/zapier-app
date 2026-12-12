'use strict';

const { version } = require('./package.json');
const { version: platformVersion } = require('zapier-platform-core');

const authentication = require('./authentication');
const accountList = require('./triggers/account_list');
const paymentSucceeded = require('./triggers/payment_succeeded');
const paymentRefunded = require('./triggers/payment_refunded');
const createPaymentLink = require('./creates/create_payment_link');
const refundPayment = require('./creates/refund_payment');

/** Every request carries the connection's access token and asks for JSON. */
const addBearer = (request, z, bundle) => {
  request.headers = request.headers || {};
  request.headers.accept = 'application/json';
  if (bundle.authData && bundle.authData.access_token) {
    request.headers.Authorization = `Bearer ${bundle.authData.access_token}`;
  }
  return request;
};

/** An expired access token answers 401; Zapier then refreshes it (autoRefresh) and retries. */
const refreshOn401 = (response, z) => {
  if (response.status === 401 && !String(response.request.url).endsWith('/v1/oauth/token')) {
    throw new z.errors.RefreshAuthError('Access token expired');
  }
  return response;
};

module.exports = {
  version,
  platformVersion,
  authentication,
  beforeRequest: [addBearer],
  afterResponse: [refreshOn401],
  triggers: {
    [accountList.key]: accountList,
    [paymentSucceeded.key]: paymentSucceeded,
    [paymentRefunded.key]: paymentRefunded,
  },
  creates: {
    [createPaymentLink.key]: createPaymentLink,
    [refundPayment.key]: refundPayment,
  },
};
