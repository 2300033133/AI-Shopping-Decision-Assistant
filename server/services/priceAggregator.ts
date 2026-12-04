// ============================================================
// ShopWise AI — Price Aggregation Service
// ============================================================

interface ListingWithMerchant {
  id: string;
  price: number;
  currency: string;
  originalPrice: number | null;
  inStock: boolean;
  url: string | null;
  lastUpdated: Date;
  merchant: {
    id: string;
    name: string;
    slug: string;
    logo: string | null;
    rating: number | null;
  };
}

export interface PriceComparison {
  lowestPrice: number;
  highestPrice: number;
  averagePrice: number;
  savingsPercent: number;
  merchantCount: number;
  bestDeal: {
    merchantName: string;
    merchantSlug: string;
    merchantLogo: string | null;
    price: number;
    url: string | null;
  } | null;
  listings: Array<{
    merchantId: string;
    merchantName: string;
    merchantSlug: string;
    merchantLogo: string | null;
    merchantRating: number | null;
    price: number;
    originalPrice: number | null;
    discount: number | null;
    inStock: boolean;
    url: string | null;
    lastUpdated: string;
    isBestPrice: boolean;
  }>;
}

export function aggregatePrices(listings: ListingWithMerchant[]): PriceComparison {
  if (!listings || listings.length === 0) {
    return {
      lowestPrice: 0,
      highestPrice: 0,
      averagePrice: 0,
      savingsPercent: 0,
      merchantCount: 0,
      bestDeal: null,
      listings: [],
    };
  }

  const inStockListings = listings.filter(l => l.inStock);
  const pricedListings = inStockListings.length > 0 ? inStockListings : listings;
  const prices = pricedListings.map(l => l.price);
  const lowestPrice = Math.min(...prices);
  const highestPrice = Math.max(...prices);
  const averagePrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
  const savingsPercent = highestPrice > 0
    ? Math.round(((highestPrice - lowestPrice) / highestPrice) * 100)
    : 0;
  const bestListing = pricedListings.find(l => l.price === lowestPrice);

  return {
    lowestPrice,
    highestPrice,
    averagePrice,
    savingsPercent,
    merchantCount: listings.length,
    bestDeal: bestListing ? {
      merchantName: bestListing.merchant.name,
      merchantSlug: bestListing.merchant.slug,
      merchantLogo: bestListing.merchant.logo,
      price: bestListing.price,
      url: bestListing.url,
    } : null,
    listings: listings.map(l => ({
      merchantId: l.merchant.id,
      merchantName: l.merchant.name,
      merchantSlug: l.merchant.slug,
      merchantLogo: l.merchant.logo,
      merchantRating: l.merchant.rating,
      price: l.price,
      originalPrice: l.originalPrice,
      discount: l.originalPrice
        ? Math.round(((l.originalPrice - l.price) / l.originalPrice) * 100)
        : null,
      inStock: l.inStock,
      url: l.url,
      lastUpdated: l.lastUpdated.toISOString(),
      isBestPrice: l.price === lowestPrice,
    })),
  };
}
