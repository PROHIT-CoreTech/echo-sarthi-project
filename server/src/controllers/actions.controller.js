const prisma = require('../config/prisma');
const { asyncHandler } = require('../middleware/error');

/* ===================== STOCKRADAR — Reorders ===================== */

// GET /api/inventory/reorders — recent reorder requests (persisted)
const listReorders = asyncHandler(async (req, res) => {
  const reorders = await prisma.reorderRequest.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  });
  res.json({ reorders });
});

// POST /api/inventory/reorders — { product, quantity, cost, urgent }
const createReorder = asyncHandler(async (req, res) => {
  const { product, quantity, cost, urgent } = req.body;
  if (!product || !quantity || cost == null) {
    return res.status(400).json({ error: 'product, quantity and cost are required' });
  }
  const reorder = await prisma.reorderRequest.create({
    data: { product, quantity: Number(quantity), cost: Number(cost), urgent: Boolean(urgent) },
  });
  res.status(201).json({ reorder });
});

/* ===================== STOCKRADAR — Alert thresholds ===================== */

// GET /api/settings/thresholds
const getThresholds = asyncHandler(async (req, res) => {
  const t = await prisma.alertThreshold.upsert({
    where: { userId: req.user.id },
    update: {},
    create: { userId: req.user.id },
  });
  res.json({ thresholds: t });
});

// PUT /api/settings/thresholds — { criticalDays, reorderDays }
const updateThresholds = asyncHandler(async (req, res) => {
  const { criticalDays, reorderDays } = req.body;
  if (!Number.isInteger(criticalDays) || !Number.isInteger(reorderDays) || criticalDays < 1 || reorderDays <= criticalDays) {
    return res.status(400).json({ error: 'reorderDays must be greater than criticalDays, both must be positive whole numbers' });
  }
  const t = await prisma.alertThreshold.upsert({
    where: { userId: req.user.id },
    update: { criticalDays, reorderDays },
    create: { userId: req.user.id, criticalDays, reorderDays },
  });
  res.json({ thresholds: t });
});

/* ===================== PRICEGUARD ===================== */

// PATCH /api/pricing/rules/:id — { active }
const toggleRule = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { active } = req.body;
  const rule = await prisma.pricingRule.update({ where: { id }, data: { active: Boolean(active) } });
  res.json({ rule });
});

// POST /api/pricing/items/:id/apply — sets yourPrice = newPrice, marks Buy Box won
const applyPrice = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const item = await prisma.pricingItem.findUnique({ where: { id } });
  if (!item) return res.status(404).json({ error: 'Pricing item not found' });
  const updated = await prisma.pricingItem.update({
    where: { id },
    data: {
      yourPrice: item.newPrice,
      buyBox: true,
      gap: 0,
      status: 'Good',
      action: 'Applied ✓',
    },
  });
  res.json({ item: updated });
});

/* ===================== DELIVERYSCORE — NDR ===================== */

// POST /api/delivery/ndr/:orderId/action — { action }
const ndrAction = asyncHandler(async (req, res) => {
  const { orderId } = req.params;
  const { action } = req.body;
  if (!action) return res.status(400).json({ error: 'action is required' });
  const record = await prisma.ndrAction.create({ data: { orderId, action } });
  res.status(201).json({ record });
});

/* ===================== OMNIVIEW — AI insights ===================== */

// PATCH /api/omniview/insights/:id — { done }
const setInsightDone = asyncHandler(async (req, res) => {
  const id = req.params.id;
  const { done } = req.body;
  const insight = await prisma.aiInsight.update({ where: { id }, data: { done: Boolean(done) } });
  res.json({ insight });
});

/* ===================== SETTINGS ===================== */

// PUT /api/settings/account — { name, business, phone, gstNumber }
const updateAccount = asyncHandler(async (req, res) => {
  const { name, business, phone, gstNumber } = req.body;
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, business, phone, gstNumber },
  });
  res.json({
    user: { id: user.id, email: user.email, name: user.name, business: user.business, phone: user.phone, gstNumber: user.gstNumber, plan: user.plan },
  });
});

// GET /api/settings/alerts
const getAlerts = asyncHandler(async (req, res) => {
  const alerts = await prisma.alertPreference.findMany({ where: { userId: req.user.id }, orderBy: { id: 'asc' } });
  res.json({ alerts });
});

// PUT /api/settings/alerts/:key — { enabled }
const updateAlert = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { enabled } = req.body;
  const alert = await prisma.alertPreference.update({
    where: { userId_key: { userId: req.user.id, key } },
    data: { enabled: Boolean(enabled) },
  });
  res.json({ alert });
});

/* ===================== BILLING ===================== */

const PLANS = {
  Growth: { price: 2499, features: '3 channels, all 9 modules, WhatsApp alerts, 1 user' },
  Pro: { price: 4999, features: 'Unlimited channels, all modules, priority WhatsApp alerts, 5 users, dedicated support' },
};

// POST /api/billing/upgrade — moves the account to the Pro plan (real DB change)
const upgradePlan = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { plan: 'Pro' } });
  res.json({
    plan: user.plan,
    price: PLANS[user.plan].price,
    note: 'Plan upgraded in your account. This demo does not process a real payment — connect Razorpay/Stripe in production to charge the card.',
  });
});

// GET /api/billing/invoice — data to render a real invoice PDF
const getInvoice = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  const plan = PLANS[user.plan] || PLANS.Growth;
  const now = new Date();
  const nextBilling = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  res.json({
    invoiceNumber: 'INV-' + now.getFullYear() + String(now.getMonth() + 1).padStart(2, '0') + '-' + user.id.slice(-6).toUpperCase(),
    date: now.toISOString().slice(0, 10),
    business: user.business || user.name,
    gstNumber: user.gstNumber || '—',
    plan: user.plan,
    price: plan.price,
    features: plan.features,
    nextBilling: nextBilling.toISOString().slice(0, 10),
  });
});

module.exports = {
  listReorders,
  createReorder,
  getThresholds,
  updateThresholds,
  toggleRule,
  applyPrice,
  ndrAction,
  setInsightDone,
  updateAccount,
  getAlerts,
  updateAlert,
  upgradePlan,
  getInvoice,
};
