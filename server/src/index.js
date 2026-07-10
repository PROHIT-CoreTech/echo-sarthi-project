require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const apiRoutes = require('./routes');
const { errorHandler } = require('./middleware/error');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN || true, credentials: true }));
app.use(express.json());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

// Basic rate limit on the API
app.use(
  '/api',
  rateLimit({ windowMs: 60_000, max: 300, standardHeaders: true, legacyHeaders: false })
);

// API
app.use('/api', apiRoutes);

// Serve the client (dashboard + login) as static files
const clientDir = path.join(__dirname, '..', '..', 'client');
app.use(express.static(clientDir));
app.get('/', (req, res) => res.sendFile(path.join(clientDir, 'login.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(clientDir, 'dashboard.html')));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`\n🚀 EcomSaarthi API + client running`);
  console.log(`   → http://localhost:${PORT}`);
  console.log(`   → Login: pratik@example.com / password123\n`);
});
