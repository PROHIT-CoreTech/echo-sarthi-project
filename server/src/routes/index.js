const express = require('express');
const { requireAuth } = require('../middleware/auth');
const auth = require('../controllers/auth.controller');
const data = require('../controllers/data.controller');
const integrations = require('../controllers/integrations.controller');
const actions = require('../controllers/actions.controller');
const otp = require('../controllers/otp.controller');

const router = express.Router();

// Health
router.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

// --- Auth (public) ---
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', requireAuth, auth.me);

// --- Module data (protected) ---
router.get('/overview', requireAuth, data.overview);
router.get('/profit', requireAuth, data.profit);
router.get('/inventory', requireAuth, data.inventory);
router.get('/returns', requireAuth, data.returns);
router.get('/pricing', requireAuth, data.pricing);
router.get('/festival', requireAuth, data.festival);
router.get('/delivery', requireAuth, data.delivery);
router.get('/omniview', requireAuth, data.omniview);
router.get('/notifications', requireAuth, data.notifications);

// --- Integrations (protected) ---
router.get('/integrations', requireAuth, integrations.list);
router.post('/integrations/:platform/connect', requireAuth, integrations.connect);
router.post('/integrations/:platform/disconnect', requireAuth, integrations.disconnect);
router.get('/integrations/:platform/sync', requireAuth, integrations.sync);

// --- StockRadar actions (protected) ---
router.get('/inventory/reorders', requireAuth, actions.listReorders);
router.post('/inventory/reorders', requireAuth, actions.createReorder);

// --- PriceGuard actions (protected) ---
router.patch('/pricing/rules/:id', requireAuth, actions.toggleRule);
router.post('/pricing/items/:id/apply', requireAuth, actions.applyPrice);

// --- DeliveryScore actions (protected) ---
router.post('/delivery/ndr/:orderId/action', requireAuth, actions.ndrAction);

// --- OmniView actions (protected) ---
router.patch('/omniview/insights/:id', requireAuth, actions.setInsightDone);

// --- Settings (protected) ---
router.get('/settings/thresholds', requireAuth, actions.getThresholds);
router.put('/settings/thresholds', requireAuth, actions.updateThresholds);
router.put('/settings/account', requireAuth, actions.updateAccount);
router.get('/settings/alerts', requireAuth, actions.getAlerts);
router.put('/settings/alerts/:key', requireAuth, actions.updateAlert);

// --- Billing (protected) ---
router.post('/billing/upgrade', requireAuth, actions.upgradePlan);
router.get('/billing/invoice', requireAuth, actions.getInvoice);

// --- OTP verification (protected) ---
router.post('/otp/request', requireAuth, otp.requestOtp);
router.post('/otp/verify', requireAuth, otp.verifyOtp);

module.exports = router;
