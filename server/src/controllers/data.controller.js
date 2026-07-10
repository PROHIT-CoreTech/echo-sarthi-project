const prisma = require('../config/prisma');
const { asyncHandler } = require('../middleware/error');

function safeJsonParse(str, fallback = []) {
  try {
    return JSON.parse(str);
  } catch (e) {
    return fallback;
  }
}

// Parse KPI rows into the shape the dashboard expects
function mapKpi(k) {
  return {
    name: k.name,
    value: k.value,
    prefix: k.prefix,
    suffix: k.suffix,
    decimals: k.decimals,
    delta: k.delta,
    up: k.up,
    bad: k.bad,
    spark: safeJsonParse(k.spark),
    tip: k.tip,
  };
}

// ---------- Overview ----------
const overview = asyncHandler(async (req, res) => {
  const [kpis, channels, products, revPoints] = await Promise.all([
    prisma.kpi.findMany({ where: { module: 'overview' }, orderBy: { sort: 'asc' } }),
    prisma.channelStat.findMany({ orderBy: { sort: 'asc' } }),
    prisma.topProduct.findMany({ orderBy: { rank: 'asc' } }),
    prisma.revenuePoint.findMany({ orderBy: [{ channel: 'asc' }, { day: 'asc' }] }),
  ]);
  const trend = { amazon: [], flipkart: [], meesho: [] };
  revPoints.forEach((p) => trend[p.channel]?.push(p.amount));
  res.json({ kpis: kpis.map(mapKpi), channels, products, trend });
});

// ---------- Profit Compass ----------
const profit = asyncHandler(async (req, res) => {
  const skus = await prisma.skuProfit.findMany({ orderBy: { id: 'asc' } });
  res.json({ skus });
});

// ---------- StockRadar ----------
const inventory = asyncHandler(async (req, res) => {
  const items = await prisma.inventoryItem.findMany({ orderBy: { dir: 'asc' } });
  // Derive reorder suggestions (7-day lead + 14-day buffer = 21 × daily sales)
  const reorder = items
    .filter((i) => i.dir <= 14)
    .map((i) => ({
      name: i.name,
      stock: i.stock,
      sales: i.dailySales,
      dir: i.dir,
      qty: 21 * i.dailySales,
      cost: 21 * i.dailySales * i.unitCost,
      urgent: i.dir < 7,
    }));
  const totalCost = reorder.reduce((a, b) => a + b.cost, 0);
  res.json({ items, reorder, summary: { totalCost, lossPrevented: 840000 } });
});

// ---------- ReturnIQ ----------
const returns = asyncHandler(async (req, res) => {
  const [reasons, skus, couriers] = await Promise.all([
    prisma.returnReason.findMany({ orderBy: { sort: 'asc' } }),
    prisma.returnSku.findMany({ orderBy: { rate: 'desc' } }),
    prisma.courier.findMany({ orderBy: { sort: 'asc' } }),
  ]);
  res.json({ reasons, skus, couriers });
});

// ---------- PriceGuard ----------
const pricing = asyncHandler(async (req, res) => {
  const [items, rules] = await Promise.all([
    prisma.pricingItem.findMany({ orderBy: { sort: 'asc' } }),
    prisma.pricingRule.findMany({ orderBy: { sort: 'asc' } }),
  ]);
  res.json({ items, rules });
});

// ---------- FestivalPlanner ----------
const festival = asyncHandler(async (req, res) => {
  const [events, roi] = await Promise.all([
    prisma.festivalEvent.findMany({ orderBy: { sort: 'asc' } }),
    prisma.eventRoi.findMany({ orderBy: { sort: 'asc' } }),
  ]);
  res.json({ events, roi });
});

// ---------- DeliveryScore ----------
const delivery = asyncHandler(async (req, res) => {
  const [kpis, couriers, zones, ndr] = await Promise.all([
    prisma.kpi.findMany({ where: { module: 'delivery' }, orderBy: { sort: 'asc' } }),
    prisma.courier.findMany({ orderBy: { sort: 'asc' } }),
    prisma.zone.findMany({ orderBy: { sort: 'asc' } }),
    prisma.ndr.findMany({ orderBy: { id: 'asc' } }),
  ]);
  res.json({ kpis: kpis.map(mapKpi), couriers, zones, ndr });
});

// ---------- OmniView ----------
const omniview = asyncHandler(async (req, res) => {
  const [pillars, channelPL, cities, allocation, ai] = await Promise.all([
    prisma.pillar.findMany({ orderBy: { sort: 'asc' } }),
    prisma.channelPL.findMany({ orderBy: { sort: 'asc' } }),
    prisma.customerCity.findMany({ orderBy: { rank: 'asc' } }),
    prisma.allocation.findMany({ orderBy: { sort: 'asc' } }),
    prisma.aiInsight.findMany({ orderBy: { sort: 'asc' } }),
  ]);
  const score = Math.round(pillars.reduce((a, b) => a + b.score, 0) / (pillars.length || 1));
  res.json({ score, pillars, channelPL, cities, allocation, ai });
});

// ---------- Notifications ----------
const notifications = asyncHandler(async (req, res) => {
  const items = await prisma.notification.findMany({ orderBy: { sort: 'asc' } });
  res.json({ notifications: items });
});

module.exports = {
  overview,
  profit,
  inventory,
  returns,
  pricing,
  festival,
  delivery,
  omniview,
  notifications,
};
