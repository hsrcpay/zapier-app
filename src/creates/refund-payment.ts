import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay, paymentField } from '../lib/api';
import { samplePayment, toZapPayment, type TZapPayment } from '../lib/resources';
import { REFUND_REASONS, type TAccountInput, type TInputField, type TPayment, type TRefundReason } from '../lib/types';

type TInput = TAccountInput & { payment_id: string; reason?: TRefundReason; reason_other?: string };

/** Full refund of a payment. */
const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TZapPayment> => {
  const { account_id, payment_id, reason = 'CUSTOMER_REQUEST', reason_other } = bundle.inputData;
  const payment = await hsrcpay<TPayment>(z, {
    url: `${API_URL}/v1/payments/${encodeURIComponent(payment_id)}/refund`,
    method: 'POST',
    params: { account_id },
    body: { reason, ...(reason === 'OTHER' && reason_other ? { reason_other } : {}) },
  });
  return toZapPayment(payment);
};

const inputFields: TInputField[] = [
  accountField,
  paymentField('The payment to refund. Pick one or map a payment id (pay_...).'),
  { key: 'reason', label: 'Reason', choices: [...REFUND_REASONS], default: 'CUSTOMER_REQUEST' },
  { key: 'reason_other', label: 'Other Reason', helpText: 'Used when Reason is OTHER.' },
];

export const refundPayment = {
  key: 'refund_payment',
  noun: 'Refund',
  display: { label: 'Refund Payment', description: 'Refunds a payment in full.' },
  operation: {
    inputFields,
    perform,
    sample: { ...samplePayment, status: 'REFUNDED' },
  },
};
