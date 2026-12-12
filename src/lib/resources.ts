import type { ZObject } from 'zapier-platform-core';
import { API_URL, hsrcpay, toMajor } from './api';
import type { TCharge, TCheckoutSession, TCustomer, TPayment, TRefund } from './types';

/** Zap field shapes: the API object plus amounts in major units. */
export type TZapPayment = TPayment & { amount_major: number | null };
export type TZapCharge = TCharge & { amount_major: number | null };
export type TZapCheckoutSession = TCheckoutSession & { final_amount_major: number | null };
export type TZapRefund = TRefund & { amount_major: number | null };

export const toZapPayment = (payment: TPayment): TZapPayment => ({ ...payment, amount_major: toMajor(payment.amount) });
export const toZapCharge = (charge: TCharge): TZapCharge => ({ ...charge, amount_major: toMajor(charge.amount) });
export const toZapCheckoutSession = (session: TCheckoutSession): TZapCheckoutSession => ({
  ...session,
  final_amount_major: toMajor(session.final_amount),
});
export const toZapRefund = (refund: TRefund): TZapRefund => ({ ...refund, amount_major: toMajor(refund.amount) });

/** Most recent first (the API's order). */
export const listPayments = (z: ZObject, accountId: string, limit = 25): Promise<TPayment[]> =>
  hsrcpay<TPayment[]>(z, { url: `${API_URL}/v1/payments/`, params: { account_id: accountId, limit: String(limit) } });

export const listCharges = (z: ZObject, accountId: string): Promise<TCharge[]> =>
  hsrcpay<TCharge[]>(z, { url: `${API_URL}/v1/charges/`, params: { account_id: accountId, limit: '50' } });

export const listCustomers =(z: ZObject, accountId: string, params: Record<string, string> = {}): Promise<TCustomer[]> =>
  hsrcpay<TCustomer[]>(z, { url: `${API_URL}/v1/customers/`, params: { account_id: accountId, limit: '50', ...params } });

export const listCheckoutSessions = (z: ZObject, accountId: string): Promise<TCheckoutSession[]> =>
  hsrcpay<TCheckoutSession[]>(z, {
    url: `${API_URL}/v1/checkout-sessions/`,
    params: { account_id: accountId, limit: '25' },
  });

export const listRefunds = (z: ZObject, accountId: string): Promise<TRefund[]> =>
  hsrcpay<TRefund[]>(z, { url: `${API_URL}/v1/refunds/`, params: { account_id: accountId, limit: '25' } });

const ISO = '2026-12-12T12:00:00.000Z';

export const samplePayment: TZapPayment = toZapPayment({
  object: 'payment',
  id: 'pay_sample',
  account_id: 'acct_sample',
  customer_id: 'cus_sample',
  checkout_session_id: 'cs_sample',
  status: 'SUCCEEDED',
  amount: '14990',
  currency: 'TRY',
  installments: null,
  metadata: { order_id: '1001' },
  created_at: ISO,
  updated_at: ISO,
});

export const sampleCharge: TZapCharge = toZapCharge({
  object: 'charge',
  id: 'ch_sample',
  account_id: 'acct_sample',
  payment_id: 'pay_sample',
  payment_method_id: 'pm_sample',
  customer_id: 'cus_sample',
  status: 'FAILED',
  amount: '14990',
  authorized_amount: '0',
  captured_amount: '0',
  refunded_amount: '0',
  currency: 'TRY',
  installments: 1,
  metadata: {},
  created_at: ISO,
  updated_at: ISO,
});

export const sampleCheckoutSession: TZapCheckoutSession = toZapCheckoutSession({
  object: 'checkout_session',
  id: 'cs_sample',
  account_id: 'acct_sample',
  payment_link_id: null,
  payment_id: 'pay_sample',
  customer_id: 'cus_sample',
  status: 'COMPLETED',
  amount_mode: 'FIXED',
  final_amount: '14990',
  currency: 'TRY',
  payer_email: 'payer@example.com',
  expires_at: null,
  completed_at: ISO,
  cancelled_at: null,
  metadata: { order_id: '1001' },
  created_at: ISO,
  updated_at: ISO,
  checkout_url: null,
});

export const sampleRefund: TZapRefund = toZapRefund({
  object: 'refund',
  id: 're_sample',
  charge_id: 'ch_sample',
  status: 'COMPLETED',
  amount: '14990',
  currency: 'TRY',
  reason: 'CUSTOMER_REQUEST',
  reason_other: null,
  error: null,
  error_message: null,
  created_at: ISO,
  updated_at: ISO,
});

export const sampleCustomer: TCustomer = {
  object: 'customer',
  id: 'cus_sample',
  account_id: 'acct_sample',
  name: 'Ayse Yilmaz',
  email: 'ayse@example.com',
  phone: '+905551112233',
  country: 'TR',
  external_reference: 'crm-1001',
  metadata: {},
  created_at: ISO,
  updated_at: ISO,
};
