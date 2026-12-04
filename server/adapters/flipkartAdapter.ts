// ============================================================
// ShopWise AI — Flipkart Affiliate API Adapter (Stub)
// ============================================================
// To use: Sign up at https://affiliate.flipkart.com/
// Get: Affiliate ID, Token
// ============================================================

import { MerchantAdapter, ExternalProduct, PriceResult, SyncResult } from './types.js';

export class FlipkartAdapter implements MerchantAdapter {
  merchantSlug = 'flipkart';

  constructor(_config?: { affiliateId: string; token: string }) {}

  async searchProducts(_query: string): Promise<ExternalProduct[]> {
    // Real implementation would use:
    // GET https://affiliate-api.flipkart.net/affiliate/1.0/search.json
    // Headers: Fk-Affiliate-Id, Fk-Affiliate-Token
    console.log('[FlipkartAdapter] searchProducts — stub');
    return [];
  }

  async getProductPrice(_sku: string): Promise<PriceResult | null> {
    console.log('[FlipkartAdapter] getProductPrice — stub');
    return null;
  }

  async syncCatalog(_categorySlug: string): Promise<SyncResult> {
    console.log('[FlipkartAdapter] syncCatalog — stub');
    return { added: 0, updated: 0, errors: 0 };
  }
}
