// ============================================================
// ShopWise AI — Amazon Product Advertising API Adapter (Stub)
// ============================================================
// To use: Sign up at https://affiliate-program.amazon.in/
// Get: Access Key, Secret Key, Partner Tag
// Then uncomment the real implementation below.
// ============================================================

import { MerchantAdapter, ExternalProduct, PriceResult, SyncResult } from './types.js';

export class AmazonAdapter implements MerchantAdapter {
  merchantSlug = 'amazon';

  // private accessKey: string;
  // private secretKey: string;
  // private partnerTag: string;

  constructor(_config?: { accessKey: string; secretKey: string; partnerTag: string }) {
    // this.accessKey = config.accessKey;
    // this.secretKey = config.secretKey;
    // this.partnerTag = config.partnerTag;
  }

  async searchProducts(_query: string): Promise<ExternalProduct[]> {
    // Real implementation would use PA-API 5.0:
    // POST https://webservices.amazon.in/paapi5/searchitems
    // Headers: x-amz-date, Authorization (HMAC-SHA256)
    // Body: { Keywords, SearchIndex, Resources: [...] }
    console.log('[AmazonAdapter] searchProducts — stub (no API key configured)');
    return [];
  }

  async getProductPrice(_sku: string): Promise<PriceResult | null> {
    // Real implementation would use PA-API 5.0:
    // POST https://webservices.amazon.in/paapi5/getitems
    // Body: { ItemIds: [asin], Resources: ["Offers.Listings.Price"] }
    console.log('[AmazonAdapter] getProductPrice — stub');
    return null;
  }

  async syncCatalog(_categorySlug: string): Promise<SyncResult> {
    console.log('[AmazonAdapter] syncCatalog — stub');
    return { added: 0, updated: 0, errors: 0 };
  }
}
