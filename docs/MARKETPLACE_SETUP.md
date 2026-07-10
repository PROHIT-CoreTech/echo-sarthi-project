# Marketplace API Setup Guide

How to get **real** API access for Amazon India, Flipkart, and Meesho, and plug it
into EcomSaarthi. Each marketplace requires a registered seller account and a
developer-app approval — none of these can be skipped; they are controlled by the
marketplaces themselves.

Once you obtain the credentials, paste them into `server/.env` and restart the
server (`npm run dev`). The matching adapter automatically switches from **demo**
to **live** mode.

> ⏱️ Realistic timeline: Amazon 1–3 weeks (developer registration + approval),
> Flipkart a few days to 2 weeks, Meesho depends on partner onboarding.

---

## 1. Amazon India — Selling Partner API (SP-API)

Amazon replaced MWS with **SP-API**. You authenticate via **Login with Amazon (LWA)**:
a long-lived *refresh token* is exchanged for short-lived *access tokens*.

### Steps

1. **Professional Seller account** on [sellercentral.amazon.in](https://sellercentral.amazon.in).
2. **Register as a developer**: Seller Central → *Apps & Services* → *Develop Apps*.
   Accept the Amazon Developer Terms. (You may need to complete Amazon's developer
   profile / eligibility questions.)
3. **Create a private app** (a "Draft app") for your own seller account:
   - Roles: request the data roles you need (e.g. *Orders*, *Inventory & Fulfillment*).
   - This gives you an **LWA Client ID** and **LWA Client Secret**.
4. **Authorize the app** to your seller account (self-authorization for a private app)
   → this produces a **Refresh Token**.
5. Note your **Marketplace ID** for India: `A21TJRUUN4KGV`, and region endpoint
   (India is on the EU region): `https://sellingpartnerapi-eu.amazon.com`.

### Fill in `server/.env`

```
AMAZON_LWA_CLIENT_ID=amzn1.application-oa2-client.xxxxxxxx
AMAZON_LWA_CLIENT_SECRET=amzn1.oa2-cs.v1.xxxxxxxx
AMAZON_REFRESH_TOKEN=Atzr|IwEBIxxxxxxxx
AMAZON_MARKETPLACE_ID=A21TJRUUN4KGV
AMAZON_REGION=eu
AMAZON_SP_API_ENDPOINT=https://sellingpartnerapi-eu.amazon.com
```

Adapter: `server/src/services/integrations/amazon.js`
(uses `GET /orders/v0/orders` and `GET /fba/inventory/v1/summaries`).

> Note: some SP-API calls additionally require **AWS SigV4 / a Restricted Data Token**
> for PII. The adapter is structured for the standard access-token flow; if you enable
> restricted reports, add the RDT step in `amazon.js` (marked as a TODO-friendly seam).

Docs: <https://developer-docs.amazon.com/sp-api/>

---

## 2. Flipkart — Seller / Marketplace API

Flipkart exposes seller APIs through the **Seller API portal**, using OAuth2.

### Steps

1. Active seller account on [seller.flipkart.com](https://seller.flipkart.com).
2. Go to the **Seller API portal**: <https://seller.flipkart.com/api-docs/> and
   register / request API access for your seller account.
3. You receive an **Application ID** and **Application Secret**.
4. Generate an **access token** using the client-credentials grant
   (scope `Seller_Api`). Self-serve tokens can be created from the API portal, or
   programmatically (the adapter does this for you from App ID + Secret).

### Fill in `server/.env`

```
FLIPKART_APP_ID=your_app_id
FLIPKART_APP_SECRET=your_app_secret
# Optional: paste a pre-generated token to skip the token call
FLIPKART_ACCESS_TOKEN=
FLIPKART_API_ENDPOINT=https://api.flipkart.net/sellers
```

Adapter: `server/src/services/integrations/flipkart.js`
(uses `POST /v3/shipments/filter` and `POST /listings/v3/search`).

Docs: <https://seller.flipkart.com/api-docs/FMSAPI.html>

---

## 3. Meesho — Supplier / Partner API

Meesho's supplier APIs are **partner-gated**: they are granted to approved
suppliers/aggregators rather than being fully self-serve.

### Steps

1. Active supplier account on [supplier.meesho.com](https://supplier.meesho.com).
2. Request API/partner access via Meesho Supplier Support or your category /
   partnerships manager (mention you need Orders + Inventory API access).
3. On approval you receive a **Client ID / Client Secret** (or a directly-issued
   **access token**).

### Fill in `server/.env`

```
MEESHO_CLIENT_ID=your_client_id
MEESHO_CLIENT_SECRET=your_client_secret
# Or, if Meesho issued a token directly:
MEESHO_ACCESS_TOKEN=
MEESHO_API_ENDPOINT=https://api.meesho.com/partner
```

Adapter: `server/src/services/integrations/meesho.js`
(uses `GET /orders/v1/list` and `GET /inventory/v1/list`).

> Meesho's exact endpoints/paths are shared during partner onboarding and may
> differ per program — adjust the paths in `meesho.js` to match the docs you receive.

---

## Verifying a live connection

After adding credentials and restarting:

```bash
# Get a token
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"pratik@example.com","password":"password123"}' | jq -r .token)

# Trigger a live sync (returns mode: "live" with real counts when configured)
curl -s http://localhost:4000/api/integrations/amazon/sync \
  -H "Authorization: Bearer $TOKEN" | jq
```

- `"mode": "demo"` → credentials not detected; still on seeded data.
- `"mode": "live"` → real orders/inventory counts pulled from the marketplace.

`GET /api/integrations` shows the live/demo status of every platform, which the
Settings → Integrations page in the dashboard reads.

---

## Mapping live data into the dashboard (next step)

The sync endpoints currently fetch and count real records. To surface real numbers
in the dashboard modules, transform each marketplace's response into EcomSaarthi's
models and upsert them (e.g. write Amazon orders into `ChannelStat` / `RevenuePoint`,
inventory into `InventoryItem`). Each adapter returns the raw marketplace payload,
so this mapping lives in one place per platform and is the recommended next
increment once your API access is approved.
