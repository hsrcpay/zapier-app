import type { Bundle, HttpRequestOptions, HttpResponse, ZObject } from 'zapier-platform-core';
import { version as platformVersion } from 'zapier-platform-core';
import packageJson from '../package.json';
import { authentication } from './authentication';
import { createCheckoutSession } from './creates/create-checkout-session';
import { createCustomer } from './creates/create-customer';
import { createPaymentLink } from './creates/create-payment-link';
import { refundPayment } from './creates/refund-payment';
import { findCustomer } from './searches/find-customer';
import { findPayment } from './searches/find-payment';
import { accountList } from './triggers/account-list';
import {
  checkoutCompleted,
  paymentCanceled,
  paymentFailed,
  paymentRefunded,
  paymentSucceeded,
  refundCompleted,
} from './triggers/hooks';
import { customerList, newCustomer, paymentList } from './triggers/polling';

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

const byKey = <T extends readonly { key: string }[]>(...items: T): Record<string, T[number]> =>
  Object.fromEntries(items.map((item) => [item.key, item]));

export default {
  version: packageJson.version,
  platformVersion,
  authentication,
  beforeRequest: [addBearer],
  afterResponse: [refreshOn401],
  triggers: {
    ...byKey(paymentSucceeded, paymentFailed, paymentRefunded, paymentCanceled, checkoutCompleted, refundCompleted),
    ...byKey(newCustomer),
    // Hidden: dropdown sources.
    ...byKey(accountList, paymentList, customerList),
  },
  creates: {
    ...byKey(createPaymentLink, createCheckoutSession),
    ...byKey(createCustomer),
    ...byKey(refundPayment),
  },
  searches: byKey(findPayment, findCustomer),
  // "Find or create customer" in one step.
  searchOrCreates: {
    find_customer: {
      key: 'find_customer',
      display: {
        label: 'Find or Create Customer',
        description: 'Finds a customer by email or external reference, or creates one.',
      },
      search: 'find_customer',
      create: 'create_customer',
    },
  },
};
