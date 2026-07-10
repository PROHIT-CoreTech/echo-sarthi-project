/**
 * Amazon India — Selling Partner API (SP-API) adapter
 *
 * Flow: exchange the long-lived REFRESH_TOKEN for a short-lived access token
 * via Login-with-Amazon (LWA), then call SP-API with that access token.
 *
 * Fill AMAZON_* in server/.env to go live. See docs/MARKETPLACE_SETUP.md.
 */
const axios = require('axios');

const LWA_TOKEN_URL = 'https://api.amazon.com/auth/o2/token';

function isConfigured() {
  return Boolean(
    process.env.AMAZON_LWA_CLIENT_ID &&
      process.env.AMAZON_LWA_CLIENT_SECRET &&
      process.env.AMAZON_REFRESH_TOKEN
  );
}

let cachedToken = null;
let cachedExpiry = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < cachedExpiry - 60_000) return cachedToken;
  const { data } = await axios.post(
    LWA_TOKEN_URL,
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: process.env.AMAZON_REFRESH_TOKEN,
      client_id: process.env.AMAZON_LWA_CLIENT_ID,
      client_secret: process.env.AMAZON_LWA_CLIENT_SECRET,
    }),
    { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
  );
  cachedToken = data.access_token;
  cachedExpiry = Date.now() + data.expires_in * 1000;
  return cachedToken;
}

let cachedClient = null;

async function client() {
  const token = await getAccessToken();
  if (!cachedClient) {
    cachedClient = axios.create({
      baseURL: process.env.AMAZON_SP_API_ENDPOINT,
      headers: { 'content-type': 'application/json' },
      timeout: 20_000,
    });
  }
  cachedClient.defaults.headers['x-amz-access-token'] = token;
  return cachedClient;
}

/** Pull orders for the last N days (SP-API: GET /orders/v0/orders). */
async function fetchOrders({ days = 30 } = {}) {
  const api = await client();
  const createdAfter = new Date(Date.now() - days * 864e5).toISOString();
  const { data } = await api.get('/orders/v0/orders', {
    params: {
      MarketplaceIds: process.env.AMAZON_MARKETPLACE_ID,
      CreatedAfter: createdAfter,
    },
  });
  return data?.payload?.Orders ?? [];
}

/** Pull FBA inventory summaries (SP-API: GET /fba/inventory/v1/summaries). */
async function fetchInventory() {
  const api = await client();
  const { data } = await api.get('/fba/inventory/v1/summaries', {
    params: {
      granularityType: 'Marketplace',
      granularityId: process.env.AMAZON_MARKETPLACE_ID,
      marketplaceIds: process.env.AMAZON_MARKETPLACE_ID,
    },
  });
  return data?.payload?.inventorySummaries ?? [];
}

module.exports = { platform: 'amazon', isConfigured, fetchOrders, fetchInventory };
