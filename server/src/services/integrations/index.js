/**
 * Integration registry.
 * Each adapter exposes: platform, isConfigured(), fetchOrders(), fetchInventory().
 * When an adapter is not configured, callers fall back to the seeded DB.
 */
const amazon = require('./amazon');
const flipkart = require('./flipkart');
const meesho = require('./meesho');

const adapters = { amazon, flipkart, meesho };

function getAdapter(platform) {
  return adapters[platform] || null;
}

// Returns live-vs-demo status for every platform (used by the Integrations page)
function statusReport() {
  return Object.values(adapters).map((a) => ({
    platform: a.platform,
    mode: a.isConfigured() ? 'live' : 'demo',
    configured: a.isConfigured(),
  }));
}

module.exports = { adapters, getAdapter, statusReport };
