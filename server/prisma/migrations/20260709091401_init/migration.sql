-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "business" TEXT,
    "phone" TEXT,
    "gstNumber" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ChannelStat" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "channel" TEXT NOT NULL,
    "emoji" TEXT NOT NULL DEFAULT '',
    "orders" INTEGER NOT NULL,
    "gmv" INTEGER NOT NULL,
    "returns" INTEGER NOT NULL,
    "returnsPct" REAL NOT NULL,
    "netRevenue" INTEGER NOT NULL,
    "margin" REAL NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "TopProduct" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rank" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "units" INTEGER NOT NULL,
    "revenue" INTEGER NOT NULL,
    "returnRate" REAL NOT NULL,
    "margin" REAL NOT NULL
);

-- CreateTable
CREATE TABLE "RevenuePoint" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "channel" TEXT NOT NULL,
    "day" INTEGER NOT NULL,
    "amount" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Kpi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "module" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "value" REAL NOT NULL,
    "prefix" TEXT NOT NULL DEFAULT '',
    "suffix" TEXT NOT NULL DEFAULT '',
    "decimals" INTEGER NOT NULL DEFAULT 0,
    "delta" REAL NOT NULL,
    "up" BOOLEAN NOT NULL,
    "bad" BOOLEAN NOT NULL DEFAULT false,
    "spark" TEXT NOT NULL,
    "tip" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "SkuProfit" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "gross" INTEGER NOT NULL,
    "fee" INTEGER NOT NULL,
    "ship" INTEGER NOT NULL,
    "returns" INTEGER NOT NULL,
    "ads" INTEGER NOT NULL,
    "cogs" INTEGER NOT NULL,
    "net" INTEGER NOT NULL,
    "margin" REAL NOT NULL
);

-- CreateTable
CREATE TABLE "InventoryItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "stock" INTEGER NOT NULL,
    "dailySales" INTEGER NOT NULL,
    "dir" INTEGER NOT NULL,
    "unitCost" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "ReturnReason" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "reason" TEXT NOT NULL,
    "returns" INTEGER NOT NULL,
    "share" REAL NOT NULL,
    "recovery" REAL NOT NULL,
    "lost" INTEGER NOT NULL,
    "fixable" TEXT NOT NULL,
    "color" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "ReturnSku" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "channel" TEXT NOT NULL,
    "sold" INTEGER NOT NULL,
    "returns" INTEGER NOT NULL,
    "rate" REAL NOT NULL,
    "reason" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "fix" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Courier" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "shipments" INTEGER NOT NULL,
    "delivered" INTEGER NOT NULL,
    "deliveredPct" REAL NOT NULL,
    "avgDays" REAL NOT NULL,
    "rtoRate" REAL NOT NULL,
    "damagePct" REAL NOT NULL,
    "score" INTEGER NOT NULL,
    "stars" INTEGER NOT NULL,
    "recommendation" TEXT NOT NULL,
    "scoreClass" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Zone" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "rto" REAL NOT NULL,
    "avgDays" REAL NOT NULL,
    "status" TEXT NOT NULL,
    "cls" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Ndr" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "orderId" TEXT NOT NULL,
    "product" TEXT NOT NULL,
    "pin" TEXT NOT NULL,
    "courier" TEXT NOT NULL,
    "attempt" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "urgent" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "PricingItem" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "yourPrice" INTEGER NOT NULL,
    "compMin" INTEGER NOT NULL,
    "buyBox" BOOLEAN NOT NULL,
    "gap" INTEGER NOT NULL,
    "impact" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "newPrice" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "PricingRule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "FestivalEvent" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "dates" TEXT NOT NULL,
    "days" INTEGER NOT NULL,
    "urgency" TEXT NOT NULL,
    "pos" REAL NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "EventRoi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "event" TEXT NOT NULL,
    "date" TEXT NOT NULL,
    "planned" INTEGER NOT NULL,
    "actual" INTEGER NOT NULL,
    "variance" REAL NOT NULL,
    "returnRate" REAL NOT NULL,
    "profit" INTEGER NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Pillar" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "ChannelPL" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "channel" TEXT NOT NULL,
    "gmv" INTEGER NOT NULL,
    "netRevenue" INTEGER NOT NULL,
    "adSpend" INTEGER NOT NULL,
    "netProfit" INTEGER NOT NULL,
    "margin" REAL NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "CustomerCity" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "rank" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "value" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "Allocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "total" INTEGER NOT NULL,
    "amazon" INTEGER NOT NULL,
    "flipkart" INTEGER NOT NULL,
    "meesho" INTEGER NOT NULL,
    "d2c" INTEGER NOT NULL,
    "reason" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "AiInsight" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "priority" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "color" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "sort" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "MarketplaceConnection" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'disconnected',
    "connectedAt" DATETIME,
    "lastSyncAt" DATETIME,
    "meta" TEXT,
    CONSTRAINT "MarketplaceConnection_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "MarketplaceConnection_userId_platform_key" ON "MarketplaceConnection"("userId", "platform");
