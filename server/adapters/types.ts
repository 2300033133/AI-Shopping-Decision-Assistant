// ============================================================
// ShopWise AI — Merchant Adapter Interface
// ============================================================

export interface ExternalProduct {
  name: string;
  brand: string;
  sku: string;
  price: number;
  currency: string;
  image: string;
  url: string;
  inStock: boolean;
}

export interface PriceResult {
  sku: string;
  price: number;
  originalPrice?: number;
  currency: string;
  inStock: boolean;
  url: string;
}

export interface SyncResult {
  added: number;
  updated: number;
  errors: number;
}

/**
 * MerchantAdapter — Pluggable interface for price syncing.
 * Implement this for each merchant API you want to integrate.
 */
export interface MerchantAdapter {
  merchantSlug: string;
  searchProducts(query: string): Promise<ExternalProduct[]>;
  getProductPrice(sku: string): Promise<PriceResult | null>;
  syncCatalog(categorySlug: string): Promise<SyncResult>;
}
