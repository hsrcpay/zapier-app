import type { Bundle, HttpRequestOptions, HttpResponse, ZObject } from 'zapier-platform-core';
import { version as platformVersion } from 'zapier-platform-core';
import packageJson from '../package.json';
import { authentication } from './authentication';
import { createPaymentLink } from './creates/create-payment-link';
import { refundPayment } from './creates/refund-payment';
import { accountList } from './triggers/account-list';
import { paymentRefunded } from './triggers/payment-refunded';
import { paymentSucceeded } from './triggers/payment-succeeded';

/** Every request carries the connection's access token and asks for JSON. */
const addBearer = (request: HttpRequestOptions, _z: ZObject, bundle: Bundle): HttpRequestOptions => {
  const accessToken = bundle.authData?.access_token;
  request.headers = { ...request.headers, accept: 'application/json' };
  if (accessToken) request.headers.Authorization = `Bearer ${accessToken}`;
  return request;
};

/** An expired access token answers 401; Zapier then refreshes it (autoRefresh) and retries. */
const refreshOn401 = (response: HttpResponse, z: ZObject): HttpResponse => {
  if (response.status === 401 && !String(response.request.url).endsWith('/v1/oauth/token')) {
    throw new z.errors.RefreshAuthError('Access token expired');
  }
  return response;
};

export default {
  version: packageJson.version,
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
