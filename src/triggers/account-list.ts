import type { Bundle, ZObject } from 'zapier-platform-core';
import { API_URL, hsrcpay } from '../lib/api';
import type { TInstallationMe } from '../lib/types';

type TAccountOption = { id: string; account_id: string; name: string };

/** Hidden trigger behind the account dropdown: the accounts this connection reaches, by name. */
const perform = async (z: ZObject, _bundle: Bundle): Promise<TAccountOption[]> => {
  const me = await hsrcpay<TInstallationMe>(z, { url: `${API_URL}/v1/oauth/me` });
  return me.accounts.map((account) => ({
    id: account.account_id,
    account_id: account.account_id,
    name: account.name ? `${account.name} (${account.account_id})` : account.account_id,
  }));
};

export const accountList = {
  key: 'account_list',
  noun: 'Account',
  display: { label: 'List Accounts', description: 'Lists the accounts this connection reaches.', hidden: true },
  operation: {
    perform,
    sample: { id: 'acct_sample', account_id: 'acct_sample', name: 'Acme (acct_sample)' } satisfies TAccountOption,
  },
};
