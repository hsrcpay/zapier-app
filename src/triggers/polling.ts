import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, toMajor } from '../lib/api';
import { listCustomers, listPayments, sampleCustomer } from '../lib/resources';
import type { TAccountInput, TCustomer } from '../lib/types';

/** Polling trigger: Zapier dedupes by `id`, the API lists newest first. */
export const newCustomer = {
  key: 'new_customer',
  noun: 'Customer',
  display: { label: 'New Customer', description: 'Triggers when a customer is created.' },
  operation: {
    inputFields: [accountField],
    perform: (z: ZObject, bundle: Bundle<TAccountInput>): Promise<TCustomer[]> =>
      listCustomers(z, bundle.inputData.account_id),
    sample: sampleCustomer,
  },
};

type TOption = { id: string; label: string };

/** Hidden trigger behind the payment dropdown: recent payments of the chosen account. */
export const paymentList = {
  key: 'payment_list',
  noun: 'Payment',
  display: { label: 'List Payments', description: 'Lists recent payments for dropdowns.', hidden: true },
  operation: {
    inputFields: [accountField],
    perform: async (z: ZObject, bundle: Bundle<TAccountInput>): Promise<TOption[]> =>
      (await listPayments(z, bundle.inputData.account_id, 50)).map((payment) => ({
        id: payment.id,
        label: `${toMajor(payment.amount)} ${payment.currency} · ${payment.status} · ${payment.id}`,
      })),
    sample: { id: 'pay_sample', label: '149.9 TRY · SUCCEEDED · pay_sample' } satisfies TOption,
  },
};

/** Hidden trigger behind the customer dropdown: recent customers of the chosen account. */
export const customerList = {
  key: 'customer_list',
  noun: 'Customer',
  display: { label: 'List Customers', description: 'Lists recent customers for dropdowns.', hidden: true },
  operation: {
    inputFields: [accountField],
    perform: async (z: ZObject, bundle: Bundle<TAccountInput>): Promise<TOption[]> =>
      (await listCustomers(z, bundle.inputData.account_id)).map((customer) => ({
        id: customer.id,
        label: customer.email ? `${customer.name} (${customer.email})` : customer.name,
      })),
    sample: { id: 'cus_sample', label: 'Ayse Yilmaz (ayse@example.com)' } satisfies TOption,
  },
};
