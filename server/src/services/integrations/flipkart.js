/**
 * Flipkart — Seller / Marketplace API adapter
 *
 * Flipkart uses OAuth2 client-credentials. You generate an access token from
 * your App ID + Secret, then call the Seller APIs with a Bearer token.
 *
 * Fill FLIPKART_* in server/.env to go live. See docs/MARKETPLACE_SETUP.md.
 */
const axios = require('axios');

const TOKEN_URL = 'https://api.flipkart.net/oauth-service/oauth/token';

function isConfigured() {
  return Boolean(
    process.env.FLIPKART_APP_ID &&
      process.env.FLIPKART_APP_SECRET &&
      (process.env.FLIPKART_ACCESS_TOKEN || true)
  );
}

let cachedToken = process.env.FLIPKART_ACCESS_TOKEN || null;
let cachedExpiry = cachedToken ? Infinity : 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < cachedExpiry - 60_000) return cachedToken;
  const basic = Buffer.from(
    `${process.env.FLIPKART_APP_ID}:${process.env.FLIPKART_APP_SECRET}`
  ).toString('base64');
  const { data } = await axios.get(TOKEN_URL, {
    params: { grant_type: 'client_credentials', scope: 'Seller_Api' },
    headers: { Authorization: `Basic ${basic}` },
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
      baseURL: process.env.FLIPKART_API_ENDPOINT,
      headers: { 'Content-Type': 'application/json' },
      timeout: 20_000,
    });
  }
  cachedClient.defaults.headers['Authorization'] = `Bearer ${token}`;
  return cachedClient;
}

/** Search recent orders (Flipkart: POST /v3/shipments/filter). */
async function fetchOrders() {
  const api = await client();
  const { data } = await api.post('/v3/shipments/filter', {
    filter: { type: 'preDispatch', states: ['APPROVED', 'PACKING_IN_PROGRESS'] },
  });
  return data?.shipments ?? [];
}

/** Listings / inventory (Flipkart: POST /listings/v3/search). */
async function fetchInventory() {
  const api = await client();
  const { data } = await api.post('/listings/v3/search', { pagination: { pageSize: 50 } });
  return data?.listings ?? [];
}

module.exports = { platform: 'flipkart', isConfigured, fetchOrders, fetchInventory };
