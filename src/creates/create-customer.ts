import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField, API_URL, hsrcpay } from '../lib/api';
import { sampleCustomer } from '../lib/resources';
import type { TAccountInput, TCustomer, TInputField } from '../lib/types';

type TInput = TAccountInput & {
  name: string;
  email?: string;
  phone?: string;
  country?: string;
  external_reference?: string;
};

const optional = (value: string | undefined): string | null => (value && value.trim() ? value.trim() : null);

const perform = (z: ZObject, bundle: Bundle<TInput>): Promise<TCustomer> =>
  hsrcpay<TCustomer>(z, {
    url: `${API_URL}/v1/customers/`,
    method: 'POST',
    params: { account_id: bundle.inputData.account_id },
    body: {
      name: bundle.inputData.name,
      email: optional(bundle.inputData.email),
      phone: optional(bundle.inputData.phone),
      country: optional(bundle.inputData.country),
      external_reference: optional(bundle.inputData.external_reference),
    },
  });

const inputFields: TInputField[] = [
  accountField,
  { key: 'name', label: 'Name', required: true },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone', helpText: 'International format, e.g. +905551112233.' },
  { key: 'country', label: 'Country', helpText: 'Two-letter code, e.g. TR.' },
  {
    key: 'external_reference',
    label: 'External Reference',
    helpText: 'Your own id for this customer (CRM, store). Find Customer can look it up later.',
  },
];

export const createCustomer = {
  key: 'create_customer',
  noun: 'Customer',
  display: { label: 'Create Customer', description: 'Creates a customer.' },
  operation: { inputFields, perform, sample: sampleCustomer },
};
