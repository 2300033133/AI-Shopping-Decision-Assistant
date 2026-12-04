// ============================================================
// ShopWise AI — Price Sync Background Worker
// ============================================================
// Periodically syncs prices from merchant adapters.
// Uses setInterval — no external queue required.
// ============================================================

import { PrismaClient } from '@prisma/client';
import { AmazonAdapter } from '../adapters/amazonAdapter.js';
import { FlipkartAdapter } from '../adapters/flipkartAdapter.js';
import type { MerchantAdapter } from '../adapters/types.js';

const prisma = new PrismaClient();

// Register adapters here when API keys are available
const adapters: MerchantAdapter[] = [
  new AmazonAdapter(),
  new FlipkartAdapter(),
];

async function syncPrices() {
  console.log(`[PriceSyncWorker] Starting sync at ${new Date().toISOString()}`);

  for (const adapter of adapters) {
    try {
      const merchant = await prisma.merchant.findUnique({
        where: { slug: adapter.merchantSlug },
      });
      if (!merchant) continue;

      // Get all products that have listings from this merchant
      const listings = await prisma.priceListing.findMany({
        where: { merchantId: merchant.id },
        include: { product: { select: { sku: true, id: true } } },
      });

      let updated = 0;
      for (const listing of listings) {
        if (!listing.product.sku) continue;

        const result = await adapter.getProductPrice(listing.product.sku);
        if (result) {
          await prisma.priceListing.update({
            where: { id: listing.id },
            data: {
              price: result.price,
              originalPrice: result.originalPrice || listing.originalPrice,
              inStock: result.inStock,
              url: result.url || listing.url,
              lastUpdated: new Date(),
            },
          });
          updated++;
        }
      }

      // Recalculate lowest/highest prices for affected products
      if (updated > 0) {
        const productIds = [...new Set(listings.map(l => l.productId))];
        for (const pid of productIds) {
          const allListings = await prisma.priceListing.findMany({
            where: { productId: pid, inStock: true },
            select: { price: true },
          });
          if (allListings.length > 0) {
            const prices = allListings.map(l => l.price);
            await prisma.product.update({
              where: { id: pid },
              data: {
                lowestPrice: Math.min(...prices),
                highestPrice: Math.max(...prices),
              },
            });
          }
        }
      }

      console.log(`[PriceSyncWorker] ${adapter.merchantSlug}: ${updated} prices updated`);
    } catch (error) {
      console.error(`[PriceSyncWorker] Error syncing ${adapter.merchantSlug}:`, error);
    }
  }

  console.log(`[PriceSyncWorker] Sync complete.`);
}

/**
 * Start the background price sync worker.
 * Default interval: 30 minutes.
 */
export function startPriceSyncWorker(intervalMs = 30 * 60 * 1000) {
  console.log(`[PriceSyncWorker] Initialized (interval: ${intervalMs / 1000}s)`);

  // Run once on startup (delayed by 10s to let server settle)
  setTimeout(() => syncPrices(), 10000);

  // Then run on interval
  setInterval(() => syncPrices(), intervalMs);
}
