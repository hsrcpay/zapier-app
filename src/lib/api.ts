import type { HttpRequestOptions, ZObject } from 'zapier-platform-core';
import type { TEnvelope, TInputField, TMinorAmount } from './types';

/** HSRCPay API origin. */
export const API_URL = 'https://api.hsrcpay.com';

/** Public page of a payment link (what the payer opens). */
export const paymentLinkUrl = (id: string): string => `${API_URL}/pml/${encodeURIComponent(id)}`;

/** Major units (149.90) to minor units (14990), the unit of every HSRCPay amount. All supported currencies use 2. */
export const toMinor = (amount: number | string): number => Math.round(Number(amount) * 100);

/** Minor units to major units, for readable Zap fields. */
export const toMajor = (minor: TMinorAmount | null | undefined): number | null =>
  minor === null || minor === undefined ? null : Number(minor) / 100;

/**
 * One API call. Returns the envelope's `data`, or throws the API's own message so the Zap history shows why it failed.
 * A 401 is left to the app's `afterResponse`, which refreshes the token.
 */
export async function hsrcpay<T>(z: ZObject, request: HttpRequestOptions & { url: string }): Promise<T> {
  const response = await z.request({ ...request, skipThrowForStatus: true });
  const body = response.data as TEnvelope<T> | undefined;
  if (response.status >= 400 || !body || body.success === false) {
    const message =
      (body && body.success === false && (body.error?.message ?? body.message)) || `HTTP ${response.status}`;
    throw new z.errors.Error(message, 'HsrcpayError', response.status);
  }
  return body.data;
}

/** Like `hsrcpay`, but a 404 is "not found" (`null`) instead of an error: for searches. */
export async function hsrcpayOrNull<T>(z: ZObject, request: HttpRequestOptions & { url: string }): Promise<T | null> {
  const response = await z.request({ ...request, skipThrowForStatus: true });
  if (response.status === 404) return null;
  const body = response.data as TEnvelope<T> | undefined;
  if (response.status >= 400 || !body || body.success === false) {
    const message =
      (body && body.success === false && (body.error?.message ?? body.message)) || `HTTP ${response.status}`;
    throw new z.errors.Error(message, 'HsrcpayError', response.status);
  }
  return body.data;
}

/** Account picker shared by every trigger, action and search: the accounts this connection reaches. */
export const accountField: TInputField = {
  key: 'account_id',
  label: 'Account',
  required: true,
  dynamic: 'account_list.account_id.account_id',
  altersDynamicFields: true,
  helpText: 'The HSRCPay account to use. Only accounts you approved when connecting are listed.',
};

/** Payment picker: recent payments of the chosen account, or a mapped payment id. */
export const paymentField = (helpText: string): TInputField => ({
  key: 'payment_id',
  label: 'Payment',
  required: true,
  dynamic: 'payment_list.id.label',
  helpText,
});

/** Customer picker: recent customers of the chosen account, or a mapped customer id. */
export const customerField = (required: boolean, helpText: string): TInputField => ({
  key: 'customer_id',
  label: 'Customer',
  required,
  dynamic: 'customer_list.id.label',
  search: 'find_customer.id',
  helpText,
});
