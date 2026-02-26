-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Product" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "brandId" INTEGER NOT NULL,
    "category" TEXT NOT NULL,
    "productType" TEXT NOT NULL DEFAULT 'FABRIC',
    "description" TEXT NOT NULL,
    "basePricePerMeter" DECIMAL NOT NULL,
    "stockMeters" DECIMAL NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Product_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Product" ("basePricePerMeter", "brandId", "category", "createdAt", "description", "id", "imageUrl", "name", "stockMeters", "updatedAt") SELECT "basePricePerMeter", "brandId", "category", "createdAt", "description", "id", "imageUrl", "name", "stockMeters", "updatedAt" FROM "Product";
DROP TABLE "Product";
ALTER TABLE "new_Product" RENAME TO "Product";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
