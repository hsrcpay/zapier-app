import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay } from '../lib/api';
import { REFUND_REASONS, type TAccountInput, type TInputField, type TPayment, type TRefundReason } from '../lib/types';

type TInput = TAccountInput & { payment_id: string; reason?: TRefundReason; reason_other?: string };

/** Full refund of a payment. */
const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TPayment> => {
  const { account_id, payment_id, reason = 'CUSTOMER_REQUEST', reason_other } = bundle.inputData;
  return hsrcpay<TPayment>(z, {
    url: `${API_URL}/v1/payments/${encodeURIComponent(payment_id)}/refund`,
    method: 'POST',
    params: { account_id },
    body: { reason, ...(reason === 'OTHER' && reason_other ? { reason_other } : {}) },
  });
};

const inputFields: TInputField[] = [
  accountField,
  { key: 'payment_id', label: 'Payment ID', required: true, helpText: 'The payment to refund, e.g. pay_...' },
  { key: 'reason', label: 'Reason', choices: [...REFUND_REASONS], default: 'CUSTOMER_REQUEST' },
  { key: 'reason_other', label: 'Other Reason', helpText: 'Used when Reason is OTHER.' },
];

export const refundPayment = {
  key: 'refund_payment',
  noun: 'Refund',
  display: { label: 'Refund Payment', description: 'Refunds a payment in full.', important: true },
  operation: {
    inputFields,
    perform,
    sample: {
      object: 'payment',
      id: 'pay_sample',
      account_id: 'acct_sample',
      customer_id: null,
      checkout_session_id: null,
      status: 'REFUNDED',
      amount: '14990',
      currency: 'TRY',
      installments: null,
      metadata: {},
      created_at: '2026-12-12T12:00:00.000Z',
      updated_at: '2026-12-12T12:05:00.000Z',
    } satisfies TPayment,
  },
};
