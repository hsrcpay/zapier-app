import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, customerField, hsrcpay, toMinor } from '../lib/api';
import { sampleCheckoutSession, toZapCheckoutSession, type TZapCheckoutSession } from '../lib/resources';
import { CURRENCIES, type TAccountInput, type TCheckoutSession, type TCurrency, type TInputField } from '../lib/types';

type TInput = TAccountInput & {
  amount: number;
  currency: TCurrency;
  customer_id?: string;
  success_url?: string;
  cancel_url?: string;
};

/** A hosted checkout for one amount; send the payer to `checkout_url`. */
const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TZapCheckoutSession> => {
  const { account_id, amount, currency, customer_id, success_url, cancel_url } = bundle.inputData;
  const session = await hsrcpay<TCheckoutSession>(z, {
    url: `${API_URL}/v1/checkout-sessions/`,
    method: 'POST',
    params: { account_id },
    body: {
      amount: toMinor(amount),
      currency,
      ...(customer_id ? { customer_id } : {}),
      ...(success_url ? { success_url } : {}),
      ...(cancel_url ? { cancel_url } : {}),
    },
  });
  return toZapCheckoutSession(session);
};

const inputFields: TInputField[] = [
  accountField,
  { key: 'amount', label: 'Amount', type: 'number', required: true, helpText: 'In major units, e.g. 149.90.' },
  { key: 'currency', label: 'Currency', required: true, choices: [...CURRENCIES], default: 'TRY' },
  customerField(false, 'Optional. The customer paying.'),
  { key: 'success_url', label: 'Success URL', helpText: 'Where the payer lands after paying.' },
  { key: 'cancel_url', label: 'Cancel URL', helpText: 'Where the payer lands after canceling.' },
];

export const createCheckoutSession = {
  key: 'create_checkout_session',
  noun: 'Checkout Session',
  display: {
    label: 'Create Checkout Session',
    description: 'Creates a hosted checkout and returns its URL to send the payer to.',
  },
  operation: {
    inputFields,
    perform,
    sample: { ...sampleCheckoutSession, status: 'PENDING', checkout_url: 'https://checkout.hsrcpay.com/sample' },
  },
};
