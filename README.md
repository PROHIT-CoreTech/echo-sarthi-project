# EcomSaarthi — Full-Stack Seller Intelligence Platform

**Aapka data, aapki tarakki.** A seller intelligence dashboard for Indian MSME
e-commerce sellers (Amazon India, Flipkart, Meesho) with a real backend, database,
JWT auth, and marketplace API integration adapters.

```
Frontend  →  Vanilla JS dashboard (9 modules) + login page
Backend   →  Node.js + Express REST API
Database  →  MongoDB (via Prisma ORM)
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

- **Node.js 18+** and npm.
- **MongoDB** (local server running or a cloud-hosted MongoDB Atlas database).

---

## Quick start (4 commands)

```bash
# 1. Configure the backend
cd server
cp .env.example .env           # on Windows: copy .env.example .env

# MAKE SURE: Update the DATABASE_URL inside server/.env with your MongoDB credentials!

# 2. Install dependencies
npm install

# 3. Initialize MongoDB collections and load seed demo data
npm run db:setup               # runs prisma db push + seed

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

## MongoDB Connection Setup

1. Locate `server/.env` and update `DATABASE_URL` with your connection URI:
   *   **Local MongoDB:** `mongodb://localhost:27017/ecomsaarthi`
   *   **MongoDB Atlas:** `mongodb+srv://<username>:<password>@cluster0.mongodb.net/ecomsaarthi?retryWrites=true&w=majority`
2. Run database sync and seed:
   ```bash
   npm run db:setup
   ```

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

## Build and Run Reference

All backend and database commands must be executed from the `server/` directory:

### 1. Build and Setup Commands
*   **Install dependencies:**
    ```bash
    npm install
    ```
*   **Generate Prisma Client:**
    ```bash
    npm run prisma:generate
    ```
*   **Push Schema to MongoDB & Seed Database:**
    ```bash
    npm run db:setup
    ```

### 2. Run Commands
*   **Start in Development Mode (Nodemon auto-reload):**
    ```bash
    npm run dev
    ```
*   **Start in Production Mode:**
    ```bash
    npm start
    ```

### 3. Utility Commands
*   **Reset MongoDB Collections & Re-seed:**
    ```bash
    npm run db:reset
    ```
*   **Re-run Seed Script:**
    ```bash
    npm run prisma:seed
    ```
*   **Open Prisma Studio (Visual DB Browser):**
    ```bash
    npx prisma studio
    ```

---

## Security notes

- Passwords are hashed with **bcrypt**; the DB never stores plaintext.
- API is protected with **JWT** (`JWT_SECRET` in `.env` — change it in production).
- Marketplace secrets live only in `server/.env` (git-ignored) and are never sent
  to the browser.
- Basic rate limiting is applied to `/api`.
