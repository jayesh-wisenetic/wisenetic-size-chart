-- CreateTable
CREATE TABLE "SizeChart" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "shop_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "type" TEXT NOT NULL DEFAULT 'table',
    "data" TEXT,
    "image" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "chart_id" INTEGER NOT NULL,
    "product_id" TEXT,
    "collection_id" TEXT,
    CONSTRAINT "Assignment_chart_id_fkey" FOREIGN KEY ("chart_id") REFERENCES "SizeChart" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Setting" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "shop_id" TEXT NOT NULL,
    "display_type" TEXT NOT NULL DEFAULT 'popup',
    "button_text" TEXT NOT NULL DEFAULT 'Size Guide',
    "button_position" TEXT NOT NULL DEFAULT 'above_cart',
    "style_config" TEXT
);

-- CreateIndex
CREATE UNIQUE INDEX "Setting_shop_id_key" ON "Setting"("shop_id");
