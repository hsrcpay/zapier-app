'use strict';

const { API_URL } = require('./lib/api');

/**
 * OAuth 2 authorization code with PKCE (S256). HSRCPay treats Zapier as a public client: the client secret is not
 * used, PKCE and the registered return URL prove the client. Access tokens live 15 minutes; refresh tokens rotate on
 * every use.
 */
module.exports = {
  type: 'oauth2',
  oauth2Config: {
    authorizeUrl: {
      url: 'https://dashboard.hsrcpay.com/oauth/authorize',
      params: {
        client_id: '{{process.env.CLIENT_ID}}',
        state: '{{bundle.inputData.state}}',
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
        response_type: 'code',
      },
    },
    getAccessToken: {
      url: `${API_URL}/v1/oauth/token`,
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
      body: {
        grant_type: 'authorization_code',
        client_id: '{{process.env.CLIENT_ID}}',
        code: '{{bundle.inputData.code}}',
        code_verifier: '{{bundle.inputData.code_verifier}}',
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
      },
    },
    refreshAccessToken: {
      url: `${API_URL}/v1/oauth/token`,
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' },
      body: {
        grant_type: 'refresh_token',
        client_id: '{{process.env.CLIENT_ID}}',
        refresh_token: '{{bundle.authData.refresh_token}}',
      },
    },
    enablePkce: true,
    autoRefresh: true,
  },
  // Returns the installation and the accounts it reaches; needs no account id.
  test: { url: `${API_URL}/v1/oauth/me` },
  connectionLabel: (z, bundle) => {
    const me = bundle.inputData && bundle.inputData.data;
    const accounts = (me && me.accounts) || [];
    return accounts.map((account) => account.account_id).join(', ') || 'HSRCPay';
  },
};
