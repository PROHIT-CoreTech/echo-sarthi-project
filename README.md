# EcomSaarthi — Full-Stack Seller Intelligence Platform

**Aapka data, aapki tarakki.** A seller intelligence dashboard for Indian MSME
e-commerce sellers (Amazon India, Flipkart, Meesho) with a real backend, database,
JWT auth, and marketplace API integration adapters.

```
Frontend  →  Vanilla JS dashboard (9 modules) + login page
Backend   →  Node.js + Express REST API
Database  →  PostgreSQL (via Prisma ORM)
Auth      →  JWT (bcrypt-hashed passwords)
Charts    →  Chart.js  |  Icons: Lucide  |  Fonts: Satoshi + Inter
```

---

## Project structure

```
ECOM SARTHI/
├─ docker-compose.yml         # PostgreSQL (+ Adminer DB UI) — no manual DB install
├─ README.md
├─ docs/
│  └─ MARKETPLACE_SETUP.md    # Step-by-step: Amazon / Flipkart / Meesho API access
├─ client/                    # Frontend (served by the backend as static files)
│  ├─ login.html              # Login screen → calls /api/auth/login
│  ├─ dashboard.html          # The full 9-module dashboard (auth-gated)
│  └─ js/
│     ├─ config.js            # API base URL
│     └─ api.js               # API client (JWT, one method per module)
└─ server/
   ├─ .env.example            # Copy to .env and fill values
   ├─ package.json
   ├─ prisma/
   │  ├─ schema.prisma        # Full data model
   │  └─ seed.js              # Seeds every module with demo data + a login
   └─ src/
      ├─ index.js             # Express app (API + serves the client)
      ├─ config/prisma.js
      ├─ middleware/           auth.js (JWT) · error.js
      ├─ routes/index.js      # All API routes
      ├─ controllers/          auth · data (all modules) · integrations
      └─ services/integrations/
         ├─ amazon.js   flipkart.js   meesho.js   index.js
```

---

## Prerequisites

- **Node.js 18+** and npm — that's it.

The app uses **SQLite by default**, so there's **no database to install** and no
Docker required. (Want PostgreSQL for production? See "Switch to PostgreSQL" below —
a `docker-compose.yml` is already included.)

---

## Quick start (4 commands)

```bash
# 1. Configure the backend
cd server
copy .env.example .env         # macOS/Linux: cp .env.example .env

# 2. Install dependencies
npm install

# 3. Create the tables and load demo data
npm run db:setup               # runs prisma migrate + seed

# 4. Start the server (serves API + the dashboard)
npm run dev
```

Now open **http://localhost:4000** and log in:

| Email | Password |
|-------|----------|
| `pratik@example.com` | `password123` |

> The dashboard's **Overview** page loads live from the database via the API
> (you'll see the header change to "Live data · synced just now"). All other
> modules render from the same seeded dataset and have ready API endpoints — see
> "Extending the wiring" below.

Optional: browse the database visually at **http://localhost:8081** (Adminer) —
system `PostgreSQL`, server `db`, user `ecomsaarthi`, password `ecomsaarthi_secret`,
database `ecomsaarthi`.

---

## Switch to PostgreSQL (optional, for production)

1. In `server/prisma/schema.prisma`, change `provider = "sqlite"` →
   `provider = "postgresql"`.
2. Start PostgreSQL (from the project root): `docker compose up -d`
   *(or use a hosted DB like Neon / Supabase / Railway).*
3. In `server/.env`, set the Postgres URL (commented example is already there):
   ```
   DATABASE_URL="postgresql://ecomsaarthi:ecomsaarthi_secret@localhost:5432/ecomsaarthi?schema=public"
   ```
4. Re-create the schema and data: `npm run db:setup`

Optional: browse the DB at **http://localhost:8081** (Adminer, included in
`docker-compose.yml`).

---

## API reference

Base URL: `http://localhost:4000/api`

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | – | Create an account |
| POST | `/auth/login` | – | Login → `{ token, user }` |
| GET | `/auth/me` | ✅ | Current user |
| GET | `/overview` | ✅ | KPIs, channels, top products, revenue trend |
| GET | `/profit` | ✅ | SKU-level P&L |
| GET | `/inventory` | ✅ | Stock + derived reorder suggestions |
| GET | `/returns` | ✅ | Reasons, per-SKU returns, courier RTO |
| GET | `/pricing` | ✅ | Price positions + pricing rules |
| GET | `/festival` | ✅ | Events + past-event ROI |
| GET | `/delivery` | ✅ | KPIs, courier scorecards, zones, NDR |
| GET | `/omniview` | ✅ | Business score, channel P&L, customers, allocation, AI feed |
| GET | `/notifications` | ✅ | Notification feed |
| GET | `/integrations` | ✅ | Per-platform connection + live/demo mode |
| POST | `/integrations/:platform/connect` | ✅ | Mark a platform connected |
| GET | `/integrations/:platform/sync` | ✅ | Pull live data (or explain demo mode) |

Protected routes require `Authorization: Bearer <token>`.

Quick test:

```bash
curl -s http://localhost:4000/api/health
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pratik@example.com","password":"password123"}' | jq -r .token)
curl -s http://localhost:4000/api/overview -H "Authorization: Bearer $TOKEN" | jq .kpis
```

---

## Real marketplace data (Amazon / Flipkart / Meesho)

The backend ships with **integration adapters** for all three marketplaces. Out of
the box they run in **demo mode** (seeded DB). The moment you add real API
credentials to `server/.env`, the matching adapter switches to **live mode** and
`/api/integrations/:platform/sync` pulls real orders + inventory.

Getting API access requires registering a developer app on each marketplace —
this is a real approval process. **Full step-by-step instructions for all three
are in [`docs/MARKETPLACE_SETUP.md`](docs/MARKETPLACE_SETUP.md).**

---

## Extending the wiring

The **Overview** page is wired to the live API as the reference implementation
(see `loadFromApi()` in `client/dashboard.html`). To make any other module live,
follow the same 3-step pattern:

```js
const d = await ESApi.profit();      // 1. fetch from the API
SKUS.splice(0, SKUS.length, ...d.skus); // 2. replace the module's data array
renderSkuTable();                    // 3. re-render
```

Every module already has a working endpoint, so no backend changes are needed.

---

## Common commands

```bash
npm run dev            # start with auto-reload (nodemon)
npm start              # start (production)
npm run prisma:seed    # re-seed the database
npm run db:reset       # drop, re-migrate, and re-seed
npx prisma studio      # visual DB editor at http://localhost:5555
```

---

## Security notes

- Passwords are hashed with **bcrypt**; the DB never stores plaintext.
- API is protected with **JWT** (`JWT_SECRET` in `.env` — change it in production).
- Marketplace secrets live only in `server/.env` (git-ignored) and are never sent
  to the browser.
- Basic rate limiting is applied to `/api`.
