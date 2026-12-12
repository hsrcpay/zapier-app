import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpayOrNull } from '../lib/api';
import { samplePayment, toZapPayment, type TZapPayment } from '../lib/resources';
import type { TAccountInput, TInputField, TPayment } from '../lib/types';

type TInput = TAccountInput & { payment_id: string };

/** Searches return an array: empty when nothing matches. */
const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TZapPayment[]> => {
  const payment = await hsrcpayOrNull<TPayment>(z, {
    url: `${API_URL}/v1/payments/${encodeURIComponent(bundle.inputData.payment_id.trim())}`,
    params: { account_id: bundle.inputData.account_id },
  });
  return payment ? [toZapPayment(payment)] : [];
};

const inputFields: TInputField[] = [
  accountField,
  { key: 'payment_id', label: 'Payment ID', required: true, helpText: 'e.g. pay_...' },
];

export const findPayment = {
  key: 'find_payment',
  noun: 'Payment',
  display: { label: 'Find Payment', description: 'Finds a payment by its ID.' },
  operation: { inputFields, perform, sample: samplePayment },
};
