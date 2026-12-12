import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay, paymentLinkUrl, toMajor, toMinor } from '../lib/api';
import { CURRENCIES, type TAccountInput, type TCurrency, type TInputField, type TPaymentLink } from '../lib/types';

type TInput = TAccountInput & { name: string; amount: number; currency: TCurrency };
type TResult = TPaymentLink & { url: string; fixed_amount_major: number | null };

/** A fixed-amount payment link; the answer carries `url`, the page to send the payer to. */
const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TResult> => {
  const link = await hsrcpay<TPaymentLink>(z, {
    url: `${API_URL}/v1/payment-links/`,
    method: 'POST',
    params: { account_id: bundle.inputData.account_id },
    body: {
      name: bundle.inputData.name,
      currency: bundle.inputData.currency,
      amount_mode: 'FIXED',
      fixed_amount: toMinor(bundle.inputData.amount),
      collect_address: 'NONE',
      collect_phone: false,
      after_completion_type: 'HOSTED_PAGE',
    },
  });
  return { ...link, url: paymentLinkUrl(link.id), fixed_amount_major: toMajor(link.fixed_amount) };
};

const inputFields: TInputField[] = [
  accountField,
  { key: 'name', label: 'Name', required: true, helpText: 'Shown to the payer, e.g. "Order #1001".' },
  { key: 'amount', label: 'Amount', type: 'number', required: true, helpText: 'In major units, e.g. 149.90.' },
  { key: 'currency', label: 'Currency', required: true, choices: [...CURRENCIES], default: 'TRY' },
];

export const createPaymentLink = {
  key: 'create_payment_link',
  noun: 'Payment Link',
  display: {
    label: 'Create Payment Link',
    description: 'Creates a fixed-amount payment link and returns its URL.',
    important: true,
  },
  operation: {
    inputFields,
    perform,
    sample: {
      object: 'payment_link',
      id: 'plink_sample',
      account_id: 'acct_sample',
      name: 'Order #1001',
      status: 'ACTIVE',
      currency: 'TRY',
      amount_mode: 'FIXED',
      fixed_amount: 14990,
      fixed_amount_major: 149.9,
      url: paymentLinkUrl('plink_sample'),
      created_at: '2026-12-12T12:00:00.000Z',
    } satisfies TResult,
  },
};
