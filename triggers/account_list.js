'use strict';

const { API_URL, unwrap } = require('../lib/api');

/** Hidden trigger behind the account dropdown: the accounts this connection reaches (`GET /v1/oauth/me`). */
const perform = async (z) => {
  const response = await z.request({ url: `${API_URL}/v1/oauth/me`, skipThrowForStatus: true });
  const me = unwrap(z, response);
  return (me.accounts || []).map((account) => ({ id: account.account_id, account_id: account.account_id }));
};

module.exports = {
  key: 'account_list',
  noun: 'Account',
  display: { label: 'List Accounts', description: 'Lists the accounts this connection reaches.', hidden: true },
  operation: {
    perform,
    sample: { id: 'acct_sample', account_id: 'acct_sample' },
  },
};
