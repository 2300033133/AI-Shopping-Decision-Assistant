// ============================================================
// ShopWise AI — Merchant Price Comparison Table
// ============================================================
import { IndianRupee, ExternalLink, Check, X, Clock, Crown } from 'lucide-react';
import { PriceComparison } from '../../services/api';

interface MerchantPriceTableProps {
  priceComparison: PriceComparison;
}

export default function MerchantPriceTable({ priceComparison }: MerchantPriceTableProps) {
  const { listings, savingsPercent } = priceComparison;

  if (listings.length === 0) return null;

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-surface-700 uppercase tracking-wider">
          Price Comparison ({listings.length} stores)
        </h3>
        {savingsPercent > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-success-50 text-success-700 text-xs font-bold">
            Up to {savingsPercent}% savings
          </span>
        )}
      </div>

      <div className="space-y-2">
        {listings.map(listing => (
          <div
            key={listing.merchantId}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
              listing.isBestPrice
                ? 'bg-success-50/50 border-success-200 ring-1 ring-success-200'
                : 'bg-surface-50 border-surface-100'
            }`}
          >
            {/* Merchant */}
            <div className="flex items-center gap-2 min-w-[100px]">
              <span className="text-lg">{listing.merchantLogo || '🏪'}</span>
              <div>
                <p className="text-sm font-semibold text-surface-800">{listing.merchantName}</p>
                {listing.merchantRating && (
                  <p className="text-[10px] text-surface-400">★ {listing.merchantRating}</p>
                )}
              </div>
            </div>

            {/* Price */}
            <div className="flex-1 flex items-center gap-2">
              <span className="text-base font-extrabold text-surface-900 flex items-center">
                <IndianRupee className="w-3.5 h-3.5" />
                {listing.price.toLocaleString('en-IN')}
              </span>
              {listing.originalPrice && listing.discount && listing.discount > 0 && (
                <>
                  <span className="text-xs text-surface-400 line-through">
                    ₹{listing.originalPrice.toLocaleString('en-IN')}
                  </span>
                  <span className="text-xs font-bold text-success-600">{listing.discount}% off</span>
                </>
              )}
            </div>

            {/* Best Price Badge */}
            {listing.isBestPrice && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-success-100 text-success-700 text-[10px] font-bold">
                <Crown className="w-3 h-3" />
                BEST
              </div>
            )}

            {/* Stock */}
            <div className="flex items-center gap-1">
              {listing.inStock ? (
                <span className="flex items-center gap-1 text-xs text-success-600">
                  <Check className="w-3 h-3" /> In Stock
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-danger-500">
                  <X className="w-3 h-3" /> Out of Stock
                </span>
              )}
            </div>

            {/* Buy Link */}
            {listing.url ? (
              <a
                href={listing.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 text-white text-xs font-semibold hover:bg-primary-700 transition-colors shrink-0"
              >
                Buy <ExternalLink className="w-3 h-3" />
              </a>
            ) : (
              <span className="text-xs text-surface-400 shrink-0">Visit store</span>
            )}
          </div>
        ))}
      </div>

      {/* Last Updated */}
      {listings[0] && (
        <div className="flex items-center gap-1 mt-2 text-[10px] text-surface-400">
          <Clock className="w-3 h-3" />
          Prices last updated: {new Date(listings[0].lastUpdated).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}
