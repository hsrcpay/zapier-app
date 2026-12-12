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
  accounts: { account_id: string; name: string | null; permissions: Record<string, string[]> }[];
};

/** Amounts are minor units everywhere (string in webhooks, number or string in the API). */
export type TMinorAmount = string | number;

export type TPayment = {
  object: 'payment';
  id: string;
  account_id: string;
  customer_id: string | null;
  checkout_session_id: string | null;
  status: string;
  amount: TMinorAmount;
  currency: string;
  installments: number | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type TCharge = {
  object: 'charge';
  id: string;
  account_id: string;
  payment_id: string;
  payment_method_id: string;
  customer_id: string | null;
  status: string;
  amount: TMinorAmount;
  authorized_amount: TMinorAmount;
  captured_amount: TMinorAmount;
  refunded_amount: TMinorAmount;
  currency: string;
  installments: number;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};

export type TCheckoutSession = {
  object: 'checkout_session';
  id: string;
  account_id: string;
  payment_link_id: string | null;
  payment_id: string | null;
  customer_id: string | null;
  status: string;
  amount_mode: string;
  final_amount: TMinorAmount | null;
  currency: string;
  payer_email: string | null;
  expires_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
  checkout_url?: string | null;
};

export type TRefund = {
  object: 'refund';
  id: string;
  charge_id: string;
  status: string;
  amount: TMinorAmount;
  currency: string;
  reason: string;
  reason_other: string | null;
  error: string | null;
  error_message: string | null;
  created_at?: string;
  updated_at?: string;
};

export type TCustomer = {
  object?: 'customer';
  id: string;
  account_id?: string;
  name: string;
  email: string | null;
  phone: string | null;
  country: string | null;
  external_reference: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at?: string;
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

/** The parts of a Zapier input field this app uses. */
export type TInputField = {
  key: string;
  label: string;
  required?: boolean;
  type?: 'string' | 'number' | 'integer' | 'boolean' | 'text';
  helpText?: string;
  choices?: readonly string[] | string[];
  default?: string;
  dynamic?: string;
  search?: string;
  altersDynamicFields?: boolean;
};
