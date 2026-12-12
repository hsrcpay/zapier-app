import type { Bundle, ZObject } from 'zapier-platform-core';
import { accountField } from '../lib/api';
import { listCustomers, sampleCustomer } from '../lib/resources';
import type { TAccountInput, TCustomer, TInputField } from '../lib/types';

type TInput = TAccountInput & { email?: string; external_reference?: string };

/** Pages of 50 scanned for an email match; the API filters by external reference itself. */
const EMAIL_SCAN_PAGES = 5;

const perform = async (z: ZObject, bundle: Bundle<TInput>): Promise<TCustomer[]> => {
  const { account_id } = bundle.inputData;
  const reference = bundle.inputData.external_reference?.trim();
  const email = bundle.inputData.email?.trim().toLowerCase();
  if (!reference && !email) {
    throw new z.errors.Error('Fill in Email or External Reference.', 'HsrcpayError', 400);
  }

  if (reference) {
    const byReference = await listCustomers(z, account_id, { external_reference: reference });
    return byReference.slice(0, 1);
  }

  for (let page = 1; page <= EMAIL_SCAN_PAGES; page += 1) {
    const customers = await listCustomers(z, account_id, { page: String(page) });
    const match = customers.find((customer) => customer.email?.toLowerCase() === email);
    if (match) return [match];
    if (customers.length < 50) break;
  }
  return [];
};

const inputFields: TInputField[] = [
  accountField,
  { key: 'email', label: 'Email', helpText: 'Fill in this or External Reference.' },
  { key: 'external_reference', label: 'External Reference', helpText: 'Your own id set on the customer.' },
];

export const findCustomer = {
  key: 'find_customer',
  noun: 'Customer',
  display: { label: 'Find Customer', description: 'Finds a customer by email or external reference.' },
  operation: { inputFields, perform, sample: sampleCustomer },
};
