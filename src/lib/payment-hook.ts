import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay, toMajor } from './api';
import type { TAccountInput, TPayment, TSubscribeData, TWebhookDelivery, TWebhookEndpoint } from './types';

/** A payment as Zap fields: the API object plus the amount in major units. */
export type TZapPayment = TPayment & { amount_major: number | null };

const toZapPayment = (payment: TPayment): TZapPayment => ({ ...payment, amount_major: toMajor(payment.amount) });

const samplePayment: TPayment = {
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
};

type THookBundle = Bundle<TAccountInput> & {
  targetUrl?: string;
  subscribeData?: TSubscribeData;
  cleanedRequest?: Partial<TWebhookDelivery<TPayment>>;
};

/**
 * A REST hook trigger on one payment event. Turning the Zap on creates a webhook endpoint on the chosen account that
 * points at the Zap; turning it off deletes it. The user never creates webhooks by hand.
 */
export function paymentHookTrigger(options: {
  key: string;
  event: `payment.${string}`;
  status: string;
  label: string;
  description: string;
}) {
  const performSubscribe = async (z: ZObject, bundle: THookBundle): Promise<TSubscribeData> => {
    if (!bundle.targetUrl) throw new z.errors.Error('Zapier sent no target URL', 'HsrcpayError', 400);
    const webhook = await hsrcpay<TWebhookEndpoint>(z, {
      url: `${API_URL}/v1/webhooks/`,
      method: 'POST',
      params: { account_id: bundle.inputData.account_id },
      body: { endpoint: bundle.targetUrl, enabled_events: [options.event] },
    });
    return { id: webhook.id, account_id: bundle.inputData.account_id };
  };

  const performUnsubscribe = async (z: ZObject, bundle: THookBundle): Promise<object> => {
    const subscription = bundle.subscribeData;
    if (!subscription) return {};
    const response = await z.request({
      url: `${API_URL}/v1/webhooks/${encodeURIComponent(subscription.id)}`,
      method: 'DELETE',
      params: { account_id: subscription.account_id },
      skipThrowForStatus: true,
    });
    // Already gone (deleted in the dashboard) is fine.
    if (response.status === 404 || response.status < 300) return {};
    throw new z.errors.Error(`Could not delete webhook ${subscription.id}`, 'HsrcpayError', response.status);
  };

  /** Delivery body: `{ id, event, createdAt, sandboxMode, data: { object: <payment> } }`. */
  const perform = async (_z: ZObject, bundle: THookBundle): Promise<TZapPayment[]> => {
    const delivery = bundle.cleanedRequest;
    const payment = delivery?.data?.object;
    if (delivery?.event !== options.event || !payment) return [];
    return [toZapPayment(payment)];
  };

  /** Recent payments in that status, so the Zap editor has real samples. */
  const performList = async (z: ZObject, bundle: THookBundle): Promise<TZapPayment[]> => {
    const payments = await hsrcpay<TPayment[]>(z, {
      url: `${API_URL}/v1/payments/`,
      params: { account_id: bundle.inputData.account_id, limit: '25' },
    });
    return payments
      .filter((payment) => payment.status === options.status)
      .slice(0, 3)
      .map(toZapPayment);
  };

  return {
    key: options.key,
    noun: 'Payment',
    display: { label: options.label, description: options.description, important: true },
    operation: {
      type: 'hook' as const,
      inputFields: [accountField],
      performSubscribe,
      performUnsubscribe,
      perform,
      performList,
      sample: toZapPayment({ ...samplePayment, status: options.status }),
    },
  };
}
