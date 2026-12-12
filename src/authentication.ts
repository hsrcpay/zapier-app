import type { Bundle, ZObject } from 'zapier-platform-core';
import { API_URL } from './lib/api';
import type { TEnvelope, TInstallationMe } from './lib/types';

const tokenRequestHeaders = { 'content-type': 'application/x-www-form-urlencoded', accept: 'application/json' };

/** Public and fixed (HSRCPay's catalog client id for Zapier), so it lives in code and needs no environment variable. */
const CLIENT_ID = 'hsrcpay_zapier';

/**
 * OAuth 2 authorization code with PKCE (S256). HSRCPay treats Zapier as a public client: no client secret, PKCE and
 * the registered return URL prove the client. Access tokens live 15 minutes; refresh tokens rotate on every use.
 */
export const authentication = {
  type: 'oauth2' as const,
  oauth2Config: {
    authorizeUrl: {
      url: 'https://dashboard.hsrcpay.com/oauth/authorize',
      params: {
        client_id: CLIENT_ID,
        state: '{{bundle.inputData.state}}',
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
        response_type: 'code',
      },
    },
    getAccessToken: {
      url: `${API_URL}/v1/oauth/token`,
      method: 'POST' as const,
      headers: tokenRequestHeaders,
      body: {
        grant_type: 'authorization_code',
        client_id: CLIENT_ID,
        code: '{{bundle.inputData.code}}',
        code_verifier: '{{bundle.inputData.code_verifier}}',
        redirect_uri: '{{bundle.inputData.redirect_uri}}',
      },
    },
    refreshAccessToken: {
      url: `${API_URL}/v1/oauth/token`,
      method: 'POST' as const,
      headers: tokenRequestHeaders,
      body: {
        grant_type: 'refresh_token',
        client_id: CLIENT_ID,
        refresh_token: '{{bundle.authData.refresh_token}}',
      },
    },
    enablePkce: true,
    autoRefresh: true,
  },
  // The installation and the accounts it reaches; needs no account id.
  test: { url: `${API_URL}/v1/oauth/me` },
  connectionLabel: (_z: ZObject, bundle: Bundle<TEnvelope<TInstallationMe>>): string => {
    // One connection can reach several accounts; each step picks its account. Label: the first account's name.
    const accounts = bundle.inputData.success ? bundle.inputData.data.accounts : [];
    const first = accounts[0];
    if (!first) return 'HSRCPay';
    const name = first.name ?? first.account_id;
    return accounts.length > 1 ? `${name} (+${accounts.length - 1} more)` : name;
  },
};
