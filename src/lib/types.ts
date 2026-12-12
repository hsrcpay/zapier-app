import type { Bundle, ZObject } from 'zapier-platform-core';

/** Every HSRCPay response: the standard envelope. */
export type TEnvelope<T> =
  | { success: true; message: 'success'; data: T }
  | { success: false; message: string; error?: { code?: number; message?: string } };

export const CURRENCIES = ['TRY', 'USD', 'EUR', 'GBP'] as const;
export type TCurrency = (typeof CURRENCIES)[number];

/** `GET /v1/oauth/me`. */
export type TInstallationMe = {
  object: 'installation';
  installation_id: string;
  client_id: string;
  platform: string;
  site_url: string;
  accounts: { account_id: string; permissions: Record<string, string[]> }[];
};

/** Payment object of the API and of `payment.*` webhook deliveries. Amounts are minor units. */
export type TPayment = {
  object: 'payment';
  id: string;
  account_id: string;
  customer_id: string | null;
  checkout_session_id: string | null;
  status: string;
  amount: string | number;
  currency: string;
  installments: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

/** Webhook delivery body. */
export type TWebhookDelivery<T> = {
  id: string;
  event: string;
  createdAt: string;
  sandboxMode: boolean;
  data: { object: T };
};

export type TWebhookEndpoint = { id: string; endpoint: string; enabled_events: string[] };

export type TPaymentLink = {
  object: 'payment_link';
  id: string;
  account_id: string;
  name: string;
  status: string;
  currency: TCurrency;
  amount_mode: 'FIXED' | 'CUSTOMER_INPUT' | 'LINE_ITEMS';
  fixed_amount?: number | null;
  created_at: string;
};

export const REFUND_REASONS = ['CUSTOMER_REQUEST', 'DEFAULT', 'RESTOCK', 'FRAUD', 'OTHER'] as const;
export type TRefundReason = (typeof REFUND_REASONS)[number];

/** Input of every operation that works on one account. */
export type TAccountInput = { account_id: string };

/** What a REST hook stores between subscribe and unsubscribe. */
export type TSubscribeData = { id: string; account_id: string };

export type TPerform<TInput, TResult> = (z: ZObject, bundle: Bundle<TInput>) => Promise<TResult>;

/** The parts of a Zapier input field this app uses. */
export type TInputField = {
  key: string;
  label: string;
  required?: boolean;
  type?: 'string' | 'number' | 'integer' | 'boolean';
  helpText?: string;
  choices?: readonly string[] | string[];
  default?: string;
  dynamic?: string;
};
