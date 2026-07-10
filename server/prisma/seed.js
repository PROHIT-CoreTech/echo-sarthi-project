/**
 * EcomSaarthi — database seed
 * Populates every module with realistic demo data and a default login.
 * Run:  npm run prisma:seed   (or automatically via  npm run db:setup)
 */
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

// Deterministic pseudo-random so charts look natural but stable
function serand(seed) {
  let s = seed;
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280);
}
function genSeries(base, weekendDrop, festivalDay, festivalBoost, seed) {
  const rand = serand(seed);
  const arr = [];
  for (let d = 1; d <= 30; d++) {
    const dow = d % 7;
    let v = base * (0.85 + rand() * 0.3);
    if (dow === 0 || dow === 6) v *= weekendDrop;
    if (dow === 3 || dow === 4) v *= 1.12;
    const dist = Math.abs(d - festivalDay);
    if (dist <= 3) v *= 1 + festivalBoost * (1 - dist / 4);
    arr.push(Math.round(v));
  }
  return arr;
}

async function main() {
  console.log('🌱 Seeding EcomSaarthi database…');

  // Wipe (order respects FKs)
  await prisma.$transaction([
    prisma.marketplaceConnection.deleteMany(),
    prisma.notification.deleteMany(),
    prisma.aiInsight.deleteMany(),
    prisma.allocation.deleteMany(),
    prisma.customerCity.deleteMany(),
    prisma.channelPL.deleteMany(),
    prisma.pillar.deleteMany(),
    prisma.eventRoi.deleteMany(),
    prisma.festivalEvent.deleteMany(),
    prisma.pricingRule.deleteMany(),
    prisma.pricingItem.deleteMany(),
    prisma.ndr.deleteMany(),
    prisma.zone.deleteMany(),
    prisma.courier.deleteMany(),
    prisma.returnSku.deleteMany(),
    prisma.returnReason.deleteMany(),
    prisma.inventoryItem.deleteMany(),
    prisma.skuProfit.deleteMany(),
    prisma.kpi.deleteMany(),
    prisma.revenuePoint.deleteMany(),
    prisma.topProduct.deleteMany(),
    prisma.channelStat.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  // ---------- Default user ----------
  await prisma.user.create({
    data: {
      email: 'pratik@example.com',
      passwordHash: await bcrypt.hash('password123', 10),
      name: 'Pratik Sathe',
      business: 'My E-Commerce Store',
      phone: '+91 98XXX XXXXX',
      gstNumber: '27XXXXX1234X1ZX',
    },
  });

  // ---------- Overview: channels ----------
  await prisma.channelStat.createMany({
    data: [
      { channel: 'Amazon India', emoji: '🛒', orders: 2341, gmv: 984200, returns: 312, returnsPct: 13.3, netRevenue: 689100, margin: 70.0, sort: 1 },
      { channel: 'Flipkart', emoji: '🛍️', orders: 1876, gmv: 621800, returns: 198, returnsPct: 10.5, netRevenue: 434200, margin: 69.8, sort: 2 },
      { channel: 'Meesho', emoji: '📦', orders: 604, gmv: 236350, returns: 87, returnsPct: 14.4, netRevenue: 95640, margin: 40.5, sort: 3 },
    ],
  });

  // ---------- Overview: top products ----------
  await prisma.topProduct.createMany({
    data: [
      { rank: 1, name: 'Wireless Earbuds Pro X1', category: 'Electronics', units: 423, revenue: 211500, returnRate: 9.2, margin: 62 },
      { rank: 2, name: 'Cotton Kurta Set (M/L)', category: 'Apparel', units: 891, revenue: 178200, returnRate: 14.1, margin: 71 },
      { rank: 3, name: 'Non-Stick Cookware 3pc', category: 'Kitchen', units: 312, revenue: 124800, returnRate: 5.3, margin: 68 },
      { rank: 4, name: 'Yoga Mat Premium 6mm', category: 'Fitness', units: 567, revenue: 113400, returnRate: 3.1, margin: 74 },
      { rank: 5, name: 'LED Desk Lamp USB-C', category: 'Electronics', units: 234, revenue: 93600, returnRate: 7.8, margin: 58 },
      { rank: 6, name: 'Silk Saree Festive', category: 'Apparel', units: 189, revenue: 189000, returnRate: 18.4, margin: 65 },
      { rank: 7, name: 'Steel Water Bottle 1L', category: 'Kitchen', units: 723, revenue: 86760, returnRate: 2.2, margin: 79 },
      { rank: 8, name: 'Bluetooth Speaker Mini', category: 'Electronics', units: 198, revenue: 79200, returnRate: 11.3, margin: 55 },
      { rank: 9, name: 'Hair Dryer 2000W', category: 'Personal Care', units: 145, revenue: 72500, returnRate: 6.9, margin: 61 },
      { rank: 10, name: 'Jute Tote Bag (Set 3)', category: 'Accessories', units: 834, revenue: 58380, returnRate: 1.8, margin: 83 },
    ],
  });

  // ---------- Overview: revenue trend (30 days x 3 channels) ----------
  const trends = {
    amazon: genSeries(23000, 0.9, 20, 0.9, 11),
    flipkart: genSeries(15000, 0.88, 20, 0.8, 29),
    meesho: genSeries(6000, 0.85, 20, 0.7, 47),
  };
  const revPoints = [];
  for (const [channel, arr] of Object.entries(trends)) {
    arr.forEach((amount, i) => revPoints.push({ channel, day: i + 1, amount }));
  }
  await prisma.revenuePoint.createMany({ data: revPoints });

  // ---------- Overview KPIs ----------
  await prisma.kpi.createMany({
    data: [
      { module: 'overview', name: 'Total GMV', value: 1842350, prefix: '₹', delta: 23.4, up: true, spark: JSON.stringify([30, 34, 32, 40, 44, 42, 55, 60, 58, 72]), tip: 'Gross Merchandise Value — total value of all orders before returns and deductions.', sort: 1 },
      { module: 'overview', name: 'Net Revenue', value: 1218940, prefix: '₹', delta: 18.1, up: true, spark: JSON.stringify([40, 42, 45, 44, 50, 54, 58, 60, 66, 70]), tip: 'Revenue remaining after returns, marketplace fees and shipping.', sort: 2 },
      { module: 'overview', name: 'Total Orders', value: 4821, delta: 31.2, up: true, spark: JSON.stringify([20, 28, 26, 35, 40, 44, 52, 58, 62, 74]), tip: 'Total confirmed orders across all channels.', sort: 3 },
      { module: 'overview', name: 'Avg Order Value', value: 382, prefix: '₹', delta: 6.1, up: false, spark: JSON.stringify([60, 58, 62, 55, 57, 52, 54, 50, 49, 48]), tip: 'Average revenue per order (GMV ÷ Orders).', sort: 4 },
      { module: 'overview', name: 'Return Rate', value: 8.3, suffix: '%', decimals: 1, delta: 1.2, up: true, bad: true, spark: JSON.stringify([30, 32, 31, 34, 36, 38, 40, 42, 44, 48]), tip: 'Share of orders returned. Lower is better.', sort: 5 },
      // Delivery KPIs
      { module: 'delivery', name: 'Total Shipments', value: 4821, delta: 31.2, up: true, spark: JSON.stringify([20, 28, 26, 35, 40, 44, 52, 58, 62, 74]), tip: 'All shipments dispatched in the last 30 days.', sort: 1 },
      { module: 'delivery', name: 'On-Time Delivery', value: 87.7, suffix: '%', decimals: 1, delta: 2.1, up: false, spark: JSON.stringify([70, 68, 66, 64, 62, 60, 58, 56, 55, 54]), tip: 'Share of orders delivered within the promised SLA window.', sort: 2 },
      { module: 'delivery', name: 'Avg Delivery Days', value: 3.8, suffix: ' days', decimals: 1, delta: 0.3, up: true, bad: true, spark: JSON.stringify([30, 32, 33, 34, 36, 38, 40, 42, 44, 46]), tip: 'Average door-to-door delivery time.', sort: 3 },
      { module: 'delivery', name: 'RTO Rate', value: 7.2, suffix: '%', decimals: 1, delta: 0.8, up: true, bad: true, spark: JSON.stringify([30, 31, 32, 34, 36, 38, 40, 41, 44, 46]), tip: 'Return to Origin — orders that never reached the customer.', sort: 4 },
      { module: 'delivery', name: 'Delivery Returns', value: 107, suffix: ' u', delta: 18, up: true, bad: true, spark: JSON.stringify([30, 34, 36, 38, 40, 44, 48, 52, 56, 60]), tip: 'Returns caused by courier damage or failed delivery.', sort: 5 },
    ],
  });

  // ---------- Profit Compass ----------
  await prisma.skuProfit.createMany({
    data: [
      { name: 'Wireless Earbuds Pro X1', channel: 'Amazon', gross: 500, fee: 75, ship: 45, returns: 28, ads: 35, cogs: 180, net: 137, margin: 27.4 },
      { name: 'Cotton Kurta Set', channel: 'Flipkart', gross: 200, fee: 24, ship: 38, returns: 22, ads: 12, cogs: 80, net: 24, margin: 12.0 },
      { name: 'Non-Stick Cookware', channel: 'Amazon', gross: 400, fee: 60, ship: 52, returns: 14, ads: 28, cogs: 120, net: 126, margin: 31.5 },
      { name: 'Yoga Mat Premium', channel: 'Meesho', gross: 200, fee: 30, ship: 42, returns: 6, ads: 8, cogs: 60, net: 54, margin: 27.0 },
      { name: 'LED Desk Lamp', channel: 'Amazon', gross: 400, fee: 60, ship: 48, returns: 22, ads: 32, cogs: 180, net: 58, margin: 14.5 },
      { name: 'Silk Saree Festive', channel: 'Flipkart', gross: 1000, fee: 120, ship: 65, returns: 95, ads: 45, cogs: 480, net: 195, margin: 19.5 },
      { name: 'Steel Water Bottle', channel: 'Amazon', gross: 120, fee: 18, ship: 32, returns: 2, ads: 5, cogs: 28, net: 35, margin: 29.2 },
      { name: 'Bluetooth Speaker', channel: 'Meesho', gross: 400, fee: 60, ship: 44, returns: 32, ads: 28, cogs: 180, net: 56, margin: 14.0 },
      { name: 'Fast Fashion Kurti', channel: 'Meesho', gross: 150, fee: 22, ship: 38, returns: 18, ads: 15, cogs: 78, net: -21, margin: -14.0 },
      { name: 'Cheap Phone Cover', channel: 'Flipkart', gross: 99, fee: 15, ship: 32, returns: 8, ads: 12, cogs: 45, net: -13, margin: -13.1 },
      { name: 'Premium Coffee Maker', channel: 'Amazon', gross: 2500, fee: 375, ship: 85, returns: 120, ads: 180, cogs: 800, net: 940, margin: 37.6 },
      { name: 'Organic Spice Box', channel: 'Flipkart', gross: 350, fee: 42, ship: 38, returns: 8, ads: 18, cogs: 98, net: 146, margin: 41.7 },
    ],
  });

  // ---------- StockRadar ----------
  await prisma.inventoryItem.createMany({
    data: [
      { name: 'Wireless Earbuds Pro X1', channel: 'Amazon', stock: 48, dailySales: 14, dir: 3, unitCost: 180 },
      { name: 'Cotton Kurta Set M/L', channel: 'Flipkart', stock: 23, dailySales: 30, dir: 1, unitCost: 80 },
      { name: 'Premium Coffee Maker', channel: 'Amazon', stock: 12, dailySales: 4, dir: 3, unitCost: 800 },
      { name: 'Silk Saree Festive', channel: 'Flipkart', stock: 35, dailySales: 6, dir: 6, unitCost: 480 },
      { name: 'Bluetooth Speaker Mini', channel: 'Meesho', stock: 67, dailySales: 10, dir: 7, unitCost: 180 },
      { name: 'LED Desk Lamp USB-C', channel: 'Amazon', stock: 91, dailySales: 12, dir: 8, unitCost: 120 },
      { name: 'Fast Fashion Kurti', channel: 'Meesho', stock: 110, dailySales: 13, dir: 8, unitCost: 78 },
      { name: 'Yoga Mat Premium', channel: 'Amazon', stock: 145, dailySales: 16, dir: 9, unitCost: 60 },
      { name: 'Non-Stick Cookware', channel: 'Amazon', stock: 180, dailySales: 17, dir: 11, unitCost: 120 },
      { name: 'Hair Dryer 2000W', channel: 'Flipkart', stock: 156, dailySales: 12, dir: 13, unitCost: 145 },
      { name: 'Organic Spice Box', channel: 'Flipkart', stock: 312, dailySales: 24, dir: 13, unitCost: 98 },
      { name: 'Steel Water Bottle', channel: 'Amazon', stock: 420, dailySales: 29, dir: 14, unitCost: 28 },
      { name: 'Jute Tote Bag Set', channel: 'Meesho', stock: 380, dailySales: 25, dir: 15, unitCost: 45 },
      { name: 'Cheap Phone Cover', channel: 'Flipkart', stock: 623, dailySales: 40, dir: 16, unitCost: 45 },
      { name: 'Wooden Photo Frame', channel: 'Amazon', stock: 234, dailySales: 11, dir: 21, unitCost: 90 },
      { name: 'Stainless Lunch Box', channel: 'Flipkart', stock: 567, dailySales: 22, dir: 26, unitCost: 110 },
      { name: 'Kids Colouring Set', channel: 'Meesho', stock: 890, dailySales: 30, dir: 30, unitCost: 55 },
      { name: 'Bamboo Toothbrush', channel: 'Amazon', stock: 1240, dailySales: 38, dir: 33, unitCost: 25 },
      { name: 'Handmade Soap Bar', channel: 'Meesho', stock: 780, dailySales: 20, dir: 39, unitCost: 40 },
      { name: 'Copper Water Bottle', channel: 'Amazon', stock: 445, dailySales: 10, dir: 45, unitCost: 320 },
      { name: 'Diary Planner 2026', channel: 'Flipkart', stock: 321, dailySales: 7, dir: 46, unitCost: 120 },
      { name: 'Linen Bedsheet Set', channel: 'Flipkart', stock: 189, dailySales: 4, dir: 47, unitCost: 480 },
      { name: 'Ceramic Mug Set 4pc', channel: 'Amazon', stock: 567, dailySales: 11, dir: 52, unitCost: 220 },
      { name: 'Canvas Tote Bag', channel: 'Meesho', stock: 1100, dailySales: 17, dir: 65, unitCost: 45 },
    ],
  });

  // ---------- ReturnIQ ----------
  await prisma.returnReason.createMany({
    data: [
      { reason: 'Listing Issue', returns: 203, share: 34, recovery: 78, lost: 62320, fixable: 'yes', color: '#f97316', sort: 1 },
      { reason: 'Product Quality', returns: 131, share: 22, recovery: 45, lost: 40940, fixable: 'partial', color: '#ef4444', sort: 2 },
      { reason: 'Courier Damage', returns: 107, share: 18, recovery: 62, lost: 33120, fixable: 'yes', color: '#a855f7', sort: 3 },
      { reason: 'Buyer Remorse', returns: 96, share: 16, recovery: 55, lost: 29760, fixable: 'no', color: '#3b82f6', sort: 4 },
      { reason: 'Wrong Item Sent', returns: 60, share: 10, recovery: 90, lost: 18180, fixable: 'yes', color: '#f59e0b', sort: 5 },
    ],
  });
  await prisma.returnSku.createMany({
    data: [
      { name: 'Silk Saree Festive', channel: 'Flipkart', sold: 189, returns: 35, rate: 18.5, reason: 'Size mismatch', action: 'Update size guide', fix: 'Add a detailed size chart with body measurements (bust/waist/length in cm) and a "fits like" note. Saree drape videos reduce size-return by ~40%.' },
      { name: 'Cotton Kurta Set', channel: 'Flipkart', sold: 891, returns: 126, rate: 14.1, reason: 'Color diff from photo', action: 'Fix listing images', fix: 'Re-shoot product under neutral 5500K lighting and add a "true colour" swatch. Colour-mismatch returns drop sharply with calibrated images.' },
      { name: 'Bluetooth Speaker', channel: 'Meesho', sold: 198, returns: 22, rate: 11.1, reason: 'Quality issue', action: 'Review supplier', fix: 'Pull the last 3 supplier batches for QC. 60% of quality returns trace to one defective batch — request replacement stock.' },
      { name: 'Wireless Earbuds', channel: 'Amazon', sold: 423, returns: 39, rate: 9.2, reason: 'Courier damage', action: 'Switch courier', fix: 'Damage clusters on DTDC shipments. Move fragile SKUs to Bluedart and add corner-protection packaging.' },
      { name: 'LED Desk Lamp', channel: 'Amazon', sold: 234, returns: 18, rate: 7.7, reason: 'Listing mismatch', action: 'Update specs', fix: 'Buyers expect USB-C but listing implies adapter. Clarify "USB-C powered, adapter not included" in bullet 1.' },
      { name: 'Premium Coffee Maker', channel: 'Amazon', sold: 52, returns: 4, rate: 7.7, reason: 'Wrong item', action: 'Fix fulfillment', fix: 'SKU mapping error at the FC — 750ml variant shipped for 1L orders. Audit the barcode-to-SKU mapping.' },
      { name: 'Non-Stick Cookware', channel: 'Amazon', sold: 312, returns: 14, rate: 4.5, reason: 'Quality issue', action: 'QC check', fix: 'Coating peel reported. Add a pre-dispatch scratch test to the QC checklist.' },
      { name: 'Hair Dryer 2000W', channel: 'Flipkart', sold: 145, returns: 6, rate: 4.1, reason: 'Courier damage', action: 'Packaging review', fix: 'Switch to double-wall boxes with foam inserts for this SKU; current mailer is too thin.' },
      { name: 'Yoga Mat Premium', channel: 'Meesho', sold: 567, returns: 17, rate: 3.0, reason: 'Buyer remorse', action: 'Normal', fix: 'Return rate is within healthy range. No action needed — keep monitoring monthly.' },
      { name: 'Steel Water Bottle', channel: 'Amazon', sold: 723, returns: 14, rate: 1.9, reason: 'None dominant', action: 'Monitor', fix: 'Best-in-class return rate. Use this listing as the template for other SKUs.' },
    ],
  });
  await prisma.courier.createMany({
    data: [
      { name: 'Delhivery', shipments: 1842, delivered: 1748, deliveredPct: 94.9, avgDays: 3.2, rtoRate: 5.1, damagePct: 0.8, score: 91, stars: 5, recommendation: 'Primary courier — increase allocation', scoreClass: 'good', sort: 1 },
      { name: 'Bluedart', shipments: 1234, delivered: 1191, deliveredPct: 96.5, avgDays: 2.8, rtoRate: 3.5, damagePct: 0.4, score: 96, stars: 5, recommendation: 'Best performer — prioritize for metro orders', scoreClass: 'good', sort: 2 },
      { name: 'Ecom Express', shipments: 876, delivered: 789, deliveredPct: 90.1, avgDays: 4.1, rtoRate: 9.9, damagePct: 1.8, score: 71, stars: 4, recommendation: 'Acceptable — review Tier-2 city performance', scoreClass: 'avg', sort: 3 },
      { name: 'DTDC', shipments: 534, delivered: 458, deliveredPct: 85.8, avgDays: 5.3, rtoRate: 14.2, damagePct: 3.1, score: 48, stars: 2, recommendation: '⚠️ Poor performance — reduce allocation by 50%', scoreClass: 'poor', sort: 4 },
      { name: 'Shadowfax', shipments: 335, delivered: 287, deliveredPct: 85.7, avgDays: 4.8, rtoRate: 14.3, damagePct: 2.6, score: 49, stars: 2, recommendation: '⚠️ Replace for non-Meesho orders immediately', scoreClass: 'poor', sort: 5 },
    ],
  });

  // ---------- DeliveryScore ----------
  await prisma.zone.createMany({
    data: [
      { name: 'Delhi NCR', rto: 4.2, avgDays: 2.1, status: 'Excellent', cls: 'good', sort: 1 },
      { name: 'Maharashtra', rto: 5.8, avgDays: 2.8, status: 'Good', cls: 'good', sort: 2 },
      { name: 'South', rto: 7.3, avgDays: 3.4, status: 'Average', cls: 'avg', sort: 3 },
      { name: 'West', rto: 8.1, avgDays: 3.9, status: 'Average', cls: 'avg', sort: 4 },
      { name: 'North', rto: 9.4, avgDays: 4.2, status: 'Average', cls: 'avg', sort: 5 },
      { name: 'East', rto: 12.8, avgDays: 5.1, status: 'Poor', cls: 'poor', sort: 6 },
      { name: 'Central', rto: 14.6, avgDays: 5.8, status: 'Poor', cls: 'poor', sort: 7 },
      { name: 'Northeast', rto: 18.2, avgDays: 7.3, status: 'Very Poor', cls: 'poor', sort: 8 },
    ],
  });
  await prisma.ndr.createMany({
    data: [
      { orderId: '#AMZ-48291', product: 'Wireless Earbuds', pin: '400092', courier: 'DTDC', attempt: '2nd', reason: 'Customer not available', action: 'Call Customer', urgent: true },
      { orderId: '#FLK-92841', product: 'Silk Saree', pin: '302001', courier: 'Shadowfax', attempt: '1st', reason: 'Wrong address', action: 'Update Address', urgent: true },
      { orderId: '#MSH-18294', product: 'Cotton Kurti', pin: '560001', courier: 'Ecom Express', attempt: '1st', reason: 'Door locked', action: 'Reschedule', urgent: false },
      { orderId: '#AMZ-48301', product: 'Yoga Mat', pin: '700001', courier: 'Delhivery', attempt: '3rd', reason: 'Refused delivery', action: 'Escalate', urgent: true },
      { orderId: '#FLK-92855', product: 'Hair Dryer', pin: '110001', courier: 'Bluedart', attempt: '1st', reason: 'Office closed', action: 'Reschedule', urgent: false },
      { orderId: '#AMZ-48322', product: 'LED Desk Lamp', pin: '380001', courier: 'DTDC', attempt: '2nd', reason: 'Customer not available', action: 'Call Customer', urgent: true },
      { orderId: '#MSH-18320', product: 'Jute Tote Bag', pin: '600001', courier: 'Ecom Express', attempt: '1st', reason: 'Address not found', action: 'Update Address', urgent: false },
      { orderId: '#FLK-92890', product: 'Steel Bottle', pin: '226001', courier: 'Shadowfax', attempt: '2nd', reason: 'Payment pending (COD)', action: 'Reschedule', urgent: false },
    ],
  });

  // ---------- PriceGuard ----------
  await prisma.pricingItem.createMany({
    data: [
      { name: 'Wireless Earbuds', yourPrice: 499, compMin: 479, buyBox: false, gap: -20, impact: 'Drop ₹20 = -4% margin', action: 'Lower to ₹478 to win BB', newPrice: 478, status: 'Overpriced', sort: 1 },
      { name: 'LED Desk Lamp', yourPrice: 399, compMin: 389, buyBox: false, gap: -10, impact: 'Drop ₹10 = -2.5% margin', action: 'Lower to ₹388 to win BB', newPrice: 388, status: 'Overpriced', sort: 2 },
      { name: 'Steel Water Bottle', yourPrice: 119, compMin: 115, buyBox: false, gap: -4, impact: 'Drop ₹4 = -3.4% margin', action: 'Lower to ₹114 to win BB', newPrice: 114, status: 'Overpriced', sort: 3 },
      { name: 'Bluetooth Speaker', yourPrice: 399, compMin: 369, buyBox: false, gap: -30, impact: 'Drop ₹30 = -7.5% margin', action: '⚠️ May not be worth it', newPrice: 368, status: 'Overpriced', sort: 4 },
      { name: 'Hair Dryer 2000W', yourPrice: 499, compMin: 489, buyBox: false, gap: -10, impact: 'Drop ₹10 = -2.0% margin', action: 'Lower to ₹488 to win BB', newPrice: 488, status: 'Overpriced', sort: 5 },
      { name: 'Yoga Mat', yourPrice: 199, compMin: 225, buyBox: true, gap: 26, impact: 'Raise ₹20 = +10% margin', action: 'Raise to ₹219, still win BB', newPrice: 219, status: 'Underpriced', sort: 6 },
      { name: 'Silk Saree', yourPrice: 999, compMin: 1099, buyBox: true, gap: 100, impact: 'Raise ₹80 = +8% margin', action: 'Raise to ₹1,079, still win BB', newPrice: 1079, status: 'Underpriced', sort: 7 },
      { name: 'Premium Coffee Maker', yourPrice: 2499, compMin: 2699, buyBox: true, gap: 200, impact: 'Raise ₹150 = +6% margin', action: 'Raise to ₹2,649, still win BB', newPrice: 2649, status: 'Underpriced', sort: 8 },
      { name: 'Organic Spice Box', yourPrice: 349, compMin: 375, buyBox: true, gap: 26, impact: 'Raise ₹20 = +5.7% margin', action: 'Raise to ₹369, still win BB', newPrice: 369, status: 'Underpriced', sort: 9 },
    ],
  });
  await prisma.pricingRule.createMany({
    data: [
      { title: 'Undercut Competitor', body: 'Always price <strong>₹5 below</strong> the cheapest competitor, but never go below your floor price.', tag: 'Applied to: Electronics category', active: true, sort: 1 },
      { title: 'Buy Box Recovery', body: 'If Buy Box is lost, drop price by <strong>3% every 24 hours</strong>. Stop when margin &lt; 15%.', tag: 'Applied to: All SKUs', active: true, sort: 2 },
      { title: 'Festival Surge', body: 'During festival season, raise prices by <strong>8%</strong>.', tag: 'Trigger: Big Billion Day, Great Indian Festival', active: false, sort: 3 },
    ],
  });

  // ---------- FestivalPlanner ----------
  await prisma.festivalEvent.createMany({
    data: [
      { name: 'Raksha Bandhan Special', dates: 'Aug 8–10, 2026', days: 30, urgency: 'red', pos: 8, sort: 1 },
      { name: 'Independence Day Sale', dates: 'Aug 14–18, 2026', days: 36, urgency: 'orange', pos: 18, sort: 2 },
      { name: 'Onam Sale', dates: 'Aug 28–Sep 2, 2026', days: 50, urgency: 'orange', pos: 30, sort: 3 },
      { name: 'Navratri/Dussehra Sale', dates: 'Oct 1–5, 2026', days: 83, urgency: 'green', pos: 52, sort: 4 },
      { name: 'Amazon Great Indian Festival', dates: 'Oct 5–11, 2026', days: 87, urgency: 'green', pos: 62, sort: 5 },
      { name: 'Big Billion Days', dates: 'Oct 7–12, 2026', days: 89, urgency: 'green', pos: 70, sort: 6 },
      { name: 'Diwali Sale', dates: 'Oct 18–22, 2026', days: 100, urgency: 'green', pos: 82, sort: 7 },
      { name: 'Singles Day 11.11', dates: 'Nov 11, 2026', days: 125, urgency: 'green', pos: 95, sort: 8 },
    ],
  });
  await prisma.eventRoi.createMany({
    data: [
      { event: 'Eid Sale', date: 'Apr 2026', planned: 320000, actual: 294500, variance: -8.0, returnRate: 10.2, profit: 118200, sort: 1 },
      { event: 'Holi Sale', date: 'Mar 2026', planned: 180000, actual: 224800, variance: 24.9, returnRate: 7.8, profit: 101160, sort: 2 },
      { event: 'Republic Day', date: 'Jan 2026', planned: 240000, actual: 198600, variance: -17.3, returnRate: 9.1, profit: 75468, sort: 3 },
      { event: 'Year End Sale', date: 'Dec 2025', planned: 450000, actual: 512400, variance: 13.9, returnRate: 8.4, profit: 230580, sort: 4 },
      { event: 'Big Billion Days', date: 'Oct 2025', planned: 800000, actual: 924000, variance: 15.5, returnRate: 11.2, profit: 360360, sort: 5 },
    ],
  });

  // ---------- OmniView ----------
  await prisma.pillar.createMany({
    data: [
      { name: 'Profitability', score: 68, color: '#f59e0b', status: '🟡 Needs work', sort: 1 },
      { name: 'Inventory Health', score: 72, color: '#f59e0b', status: '🟡 3 critical SKUs', sort: 2 },
      { name: 'Customer Satisfaction', score: 88, color: '#22c55e', status: '🟢 Excellent', sort: 3 },
      { name: 'Pricing Competitiveness', score: 71, color: '#f59e0b', status: '🟡 5 SKUs overpriced', sort: 4 },
      { name: 'Delivery Excellence', score: 81, color: '#22c55e', status: '🟢 Good', sort: 5 },
    ],
  });
  await prisma.channelPL.createMany({
    data: [
      { channel: 'Amazon', gmv: 984200, netRevenue: 689100, adSpend: 98420, netProfit: 590680, margin: 60.0, sort: 1 },
      { channel: 'Flipkart', gmv: 621800, netRevenue: 434200, adSpend: 62180, netProfit: 372020, margin: 59.8, sort: 2 },
      { channel: 'Meesho', gmv: 236350, netRevenue: 95640, adSpend: 11817, netProfit: 83823, margin: 35.4, sort: 3 },
    ],
  });
  await prisma.customerCity.createMany({
    data: [
      { rank: 1, name: 'Mumbai', value: 324100 },
      { rank: 2, name: 'Delhi', value: 287400 },
      { rank: 3, name: 'Bengaluru', value: 214800 },
      { rank: 4, name: 'Hyderabad', value: 192300 },
      { rank: 5, name: 'Pune', value: 168700 },
    ],
  });
  await prisma.allocation.createMany({
    data: [
      { name: 'Wireless Earbuds', total: 500, amazon: 300, flipkart: 150, meesho: 50, d2c: 0, reason: 'Amazon has higher margin & lower RTO', sort: 1 },
      { name: 'Cotton Kurta Set', total: 1000, amazon: 200, flipkart: 500, meesho: 300, d2c: 0, reason: 'Flipkart has highest volume for apparel', sort: 2 },
      { name: 'Organic Spice Box', total: 400, amazon: 150, flipkart: 150, meesho: 0, d2c: 100, reason: 'D2C has best margin for premium items', sort: 3 },
      { name: 'Yoga Mat', total: 600, amazon: 300, flipkart: 200, meesho: 100, d2c: 0, reason: 'Even split, Meesho drives volume', sort: 4 },
      { name: 'Ceramic Mug Set', total: 300, amazon: 200, flipkart: 50, meesho: 0, d2c: 50, reason: 'Amazon + D2C for premium kitchenware', sort: 5 },
    ],
  });
  await prisma.aiInsight.createMany({
    data: [
      { priority: 'urgent', label: 'Urgent', text: 'Cotton Kurta Set has 1 day of stock left on Flipkart. Order 630 units today. Estimated cost: ₹50,400', action: 'Order Now', sort: 1 },
      { priority: 'urgent', label: 'Urgent', text: 'Wireless Earbuds lost Buy Box on Amazon (₹499 vs competitor ₹479). Lower to ₹478 to recapture.', action: 'Update Price', sort: 2 },
      { priority: 'today', label: 'Today', text: 'Raksha Bandhan is 30 days away. Order 175 extra Cotton Kurti units + increase ad budget by ₹12,000.', action: 'Plan Event', sort: 3 },
      { priority: 'today', label: 'Today', text: 'DTDC has 14.2% RTO — switch 534 monthly shipments to Delhivery. Monthly saving: ~₹28,400.', action: 'Switch Courier', sort: 4 },
      { priority: 'opp', label: 'Opportunity', text: 'Yoga Mat is underpriced by ₹26. Raise to ₹219 to earn extra ₹4,160/month with same conversion.', action: 'Raise Price', sort: 5 },
      { priority: 'opp', label: 'Opportunity', text: 'Organic Spice Box has 41.7% margin and zero complaints. Double ad spend to scale.', action: 'Scale Ads', sort: 6 },
    ],
  });
  await prisma.notification.createMany({
    data: [
      { color: '#ef4444', text: 'Cotton Kurta — 1 day of stock left', time: '2 min ago', sort: 1 },
      { color: '#ef4444', text: 'Buy Box lost: Wireless Earbuds on Amazon', time: '45 min ago', sort: 2 },
      { color: '#f59e0b', text: 'Raksha Bandhan — 30 days away. Start planning', time: '1 hour ago', sort: 3 },
      { color: '#22c55e', text: 'Weekly report ready: Revenue up 23.4%', time: 'Yesterday', sort: 4 },
      { color: '#22c55e', text: 'New Flipkart payment: ₹4,34,200 received', time: '2 days ago', sort: 5 },
    ],
  });

  console.log('✅ Seed complete. Login → pratik@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
