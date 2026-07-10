const express = require('express');
const { requireAuth } = require('../middleware/auth');
const auth = require('../controllers/auth.controller');
const data = require('../controllers/data.controller');
const integrations = require('../controllers/integrations.controller');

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

module.exports = router;
