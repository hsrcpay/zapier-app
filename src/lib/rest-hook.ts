import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay } from './api';
import type { TAccountInput, TSubscribeData, TWebhookDelivery, TWebhookEndpoint } from './types';

type THookBundle<TObject> = Bundle<TAccountInput> & {
  targetUrl?: string;
  subscribeData?: TSubscribeData;
  cleanedRequest?: Partial<TWebhookDelivery<TObject>>;
};

/**
 * A REST hook trigger on one or more HSRCPay webhook events. Turning the Zap on creates a webhook endpoint on the
 * chosen account that points at the Zap; turning it off deletes it. The user never creates webhooks by hand.
 *
 * `toZap` shapes the delivered object into Zap fields; `list` returns recent objects for samples in the Zap editor.
 */
export function restHookTrigger<TObject extends { id: string }, TZap extends { id: string }>(options: {
  key: string;
  noun: string;
  label: string;
  description: string;
  events: readonly string[];
  toZap: (object: TObject) => TZap;
  list: (z: ZObject, accountId: string) => Promise<TObject[]>;
  sample: TZap;
}) {
  const performSubscribe = async (z: ZObject, bundle: THookBundle<TObject>): Promise<TSubscribeData> => {
    if (!bundle.targetUrl) throw new z.errors.Error('Zapier sent no target URL', 'HsrcpayError', 400);
    const webhook = await hsrcpay<TWebhookEndpoint>(z, {
      url: `${API_URL}/v1/webhooks/`,
      method: 'POST',
      params: { account_id: bundle.inputData.account_id },
      body: { endpoint: bundle.targetUrl, enabled_events: [...options.events] },
    });
    return { id: webhook.id, account_id: bundle.inputData.account_id };
  };

  const performUnsubscribe = async (z: ZObject, bundle: THookBundle<TObject>): Promise<object> => {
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

  /** Delivery body: `{ id, event, createdAt, sandboxMode, data: { object } }`. */
  const perform = async (_z: ZObject, bundle: THookBundle<TObject>): Promise<TZap[]> => {
    const delivery = bundle.cleanedRequest;
    const object = delivery?.data?.object;
    if (!delivery?.event || !options.events.includes(delivery.event) || !object) return [];
    return [options.toZap(object)];
  };

  const performList = async (z: ZObject, bundle: THookBundle<TObject>): Promise<TZap[]> =>
    (await options.list(z, bundle.inputData.account_id)).slice(0, 3).map(options.toZap);

  return {
    key: options.key,
    noun: options.noun,
    display: { label: options.label, description: options.description },
    operation: {
      type: 'hook' as const,
      inputFields: [accountField],
      performSubscribe,
      performUnsubscribe,
      perform,
      performList,
      sample: options.sample,
    },
  };
}
