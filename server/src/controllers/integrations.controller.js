const prisma = require('../config/prisma');
const { asyncHandler } = require('../middleware/error');
const { getAdapter, statusReport } = require('../services/integrations');

const PLATFORMS = ['amazon', 'flipkart', 'meesho', 'shopify'];

// GET /api/integrations — connection status for the logged-in user
const list = asyncHandler(async (req, res) => {
  const conns = await prisma.marketplaceConnection.findMany({
    where: { userId: req.user.id },
  });
  const byPlatform = Object.fromEntries(conns.map((c) => [c.platform, c]));
  const envStatus = Object.fromEntries(statusReport().map((s) => [s.platform, s.mode]));

  const platforms = PLATFORMS.map((p) => ({
    platform: p,
    status: byPlatform[p]?.status || 'disconnected',
    connectedAt: byPlatform[p]?.connectedAt || null,
    lastSyncAt: byPlatform[p]?.lastSyncAt || null,
    // "live" only when real API credentials are present in the environment
    mode: envStatus[p] || 'demo',
  }));
  res.json({ platforms });
});

// POST /api/integrations/:platform/connect — record/refresh a connection
const connect = asyncHandler(async (req, res) => {
  const { platform } = req.params;
  if (!PLATFORMS.includes(platform)) {
    return res.status(400).json({ error: 'Unknown platform' });
  }
  const conn = await prisma.marketplaceConnection.upsert({
    where: { userId_platform: { userId: req.user.id, platform } },
    update: { status: 'connected', connectedAt: new Date() },
    create: { userId: req.user.id, platform, status: 'connected', connectedAt: new Date() },
  });
  res.json({ connection: conn });
});

// POST /api/integrations/:platform/disconnect
const disconnect = asyncHandler(async (req, res) => {
  const { platform } = req.params;
  await prisma.marketplaceConnection.updateMany({
    where: { userId: req.user.id, platform },
    data: { status: 'disconnected' },
  });
  res.json({ ok: true });
});

// GET /api/integrations/:platform/sync — pull live data (or explain demo mode)
const sync = asyncHandler(async (req, res) => {
  const { platform } = req.params;
  const adapter = getAdapter(platform);
  if (!adapter) return res.status(400).json({ error: 'Unknown platform' });

  if (!adapter.isConfigured()) {
    return res.json({
      mode: 'demo',
      message:
        `${platform} API credentials are not set. Running on seeded demo data. ` +
        `Add ${platform.toUpperCase()}_* keys in server/.env to sync live. See docs/MARKETPLACE_SETUP.md`,
    });
  }

  const [orders, inventory] = await Promise.all([
    adapter.fetchOrders({ days: 30 }).catch((e) => ({ error: e.message })),
    adapter.fetchInventory().catch((e) => ({ error: e.message })),
  ]);
  await prisma.marketplaceConnection.updateMany({
    where: { userId: req.user.id, platform },
    data: { lastSyncAt: new Date() },
  });
  res.json({
    mode: 'live',
    orders: Array.isArray(orders) ? orders.length : orders,
    inventory: Array.isArray(inventory) ? inventory.length : inventory,
  });
});

module.exports = { list, connect, disconnect, sync };
