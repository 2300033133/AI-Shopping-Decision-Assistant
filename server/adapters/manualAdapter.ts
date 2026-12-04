// ============================================================
// ShopWise AI — Manual Adapter (for seed / admin-entered data)
// ============================================================

import { MerchantAdapter, ExternalProduct, PriceResult, SyncResult } from './types.js';

export class ManualAdapter implements MerchantAdapter {
  merchantSlug = 'manual';

  async searchProducts(_query: string): Promise<ExternalProduct[]> {
    // Manual entries are managed through the database directly
    return [];
  }

  async getProductPrice(_sku: string): Promise<PriceResult | null> {
    return null;
  }

  async syncCatalog(_categorySlug: string): Promise<SyncResult> {
    // No-op for manual entries
    return { added: 0, updated: 0, errors: 0 };
  }
}
