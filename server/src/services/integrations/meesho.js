/**
 * Meesho — Supplier / Partner API adapter
 *
 * Meesho's supplier APIs are partner-gated: access is granted to approved
 * suppliers/aggregators who receive a client id/secret and issue a bearer token.
 *
 * Fill MEESHO_* in server/.env to go live. See docs/MARKETPLACE_SETUP.md.
 */
const axios = require('axios');

function isConfigured() {
  return Boolean(
    process.env.MEESHO_ACCESS_TOKEN ||
      (process.env.MEESHO_CLIENT_ID && process.env.MEESHO_CLIENT_SECRET)
  );
}

let cachedToken = process.env.MEESHO_ACCESS_TOKEN || null;
let cachedExpiry = cachedToken ? Infinity : 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < cachedExpiry - 60_000) return cachedToken;
  const { data } = await axios.post(`${process.env.MEESHO_API_ENDPOINT}/auth/token`, {
    client_id: process.env.MEESHO_CLIENT_ID,
    client_secret: process.env.MEESHO_CLIENT_SECRET,
    grant_type: 'client_credentials',
  });
  cachedToken = data.access_token;
  cachedExpiry = Date.now() + (data.expires_in || 3600) * 1000;
  return cachedToken;
}

let cachedClient = null;

async function client() {
  const token = await getAccessToken();
  if (!cachedClient) {
    cachedClient = axios.create({
      baseURL: process.env.MEESHO_API_ENDPOINT,
      headers: { 'Content-Type': 'application/json' },
      timeout: 20_000,
    });
  }
  cachedClient.defaults.headers['Authorization'] = `Bearer ${token}`;
  return cachedClient;
}

/** Recent orders (Meesho: GET /orders/v1/list). */
async function fetchOrders() {
  const api = await client();
  const { data } = await api.get('/orders/v1/list', { params: { status: 'all', limit: 100 } });
  return data?.orders ?? [];
}

/** Inventory (Meesho: GET /inventory/v1/list). */
async function fetchInventory() {
  const api = await client();
  const { data } = await api.get('/inventory/v1/list', { params: { limit: 100 } });
  return data?.items ?? [];
}

module.exports = { platform: 'meesho', isConfigured, fetchOrders, fetchInventory };
