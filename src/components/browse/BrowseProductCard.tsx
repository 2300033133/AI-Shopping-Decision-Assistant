// ============================================================
// ShopWise AI — Browse Product Card (Multi-Merchant Pricing)
// ============================================================
import { Heart, BarChart3, Star, IndianRupee, Store, Info, ExternalLink } from 'lucide-react';
import { ApiProduct } from '../../services/api';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types/types';

/** Convert API product to the local Product type for caching */
function apiProductToProduct(p: ApiProduct): Product {
  return {
    id: p.id,
    name: p.name,
    brand: p.brand,
    category: p.category.slug,
    price: p.priceComparison.lowestPrice || 0,
    rating: p.avgRating,
    reviewCount: p.reviewCount,
    image: p.image,
    description: p.description,
    specs: p.specs,
    pros: p.pros,
    cons: p.cons,
    tags: p.tags,
  };
}

interface BrowseProductCardProps {
  product: ApiProduct;
  index: number;
  onViewDetails: (product: ApiProduct) => void;
}

export default function BrowseProductCard({ product, index, onViewDetails }: BrowseProductCardProps) {
  const { state, dispatch } = useApp();
  const pc = product.priceComparison;
  const isSaved = state.savedProducts.includes(product.id);
  const isInComparison = state.comparisonList.includes(product.id);
  const topListings = pc.listings.slice(0, 3);

  /** Cache the product in global state so Compare/Saved pages can find it */
  const ensureCached = () => {
    if (!state.productCache[product.id]) {
      dispatch({ type: 'CACHE_PRODUCT', payload: apiProductToProduct(product) });
    }
  };

  return (
    <div
      className="group bg-white rounded-2xl overflow-hidden shadow-soft border border-surface-100 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 animate-fade-in-up flex flex-col relative"
      style={{ animationDelay: `${Math.min(index, 8) * 50}ms`, animationFillMode: 'both' }}
    >
      {/* Save Button */}
      <button
        onClick={() => { ensureCached(); dispatch({ type: 'TOGGLE_SAVE_PRODUCT', payload: product.id }); }}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all ${
          isSaved
            ? 'bg-danger-500 text-white shadow-md'
            : 'bg-white/80 backdrop-blur-sm text-surface-400 hover:text-danger-500 shadow-sm opacity-0 group-hover:opacity-100'
        }`}
      >
        <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
      </button>

      {/* Savings Badge */}
      {pc.savingsPercent > 5 && (
        <div className="absolute top-3 left-3 z-10 px-2 py-0.5 rounded-full bg-success-500 text-white text-[10px] font-bold shadow-md">
          Save {pc.savingsPercent}%
        </div>
      )}

      {/* Image */}
      <div
        className="relative h-40 bg-gradient-to-br from-surface-50 to-surface-100 overflow-hidden cursor-pointer"
        onClick={() => onViewDetails(product)}
      >
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => {
            (e.target as HTMLImageElement).style.display = 'none';
            (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
          }}
        />
        <div className="hidden w-full h-full flex items-center justify-center text-surface-300 absolute inset-0">
          <Info className="w-10 h-10" />
        </div>
        <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-semibold text-surface-600 uppercase tracking-wider">
          {product.category.name}
        </span>
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between mb-0.5">
          <p className="text-xs text-primary-600 font-semibold uppercase tracking-wider">{product.brand}</p>
          <div className="flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
            <span className="text-xs font-semibold text-surface-700">{product.avgRating}</span>
            <span className="text-[10px] text-surface-400">({product.reviewCount.toLocaleString()})</span>
          </div>
        </div>

        <h3
          className="text-sm font-bold text-surface-800 mb-2 line-clamp-2 cursor-pointer hover:text-primary-700 transition-colors"
          onClick={() => onViewDetails(product)}
        >
          {product.name}
        </h3>

        {/* Price + Merchant Count */}
        <div className="flex items-end justify-between mb-2">
          <div>
            <span className="text-lg font-extrabold text-surface-900 flex items-center">
              <IndianRupee className="w-3.5 h-3.5" />
              {(pc.lowestPrice || 0).toLocaleString('en-IN')}
            </span>
            {pc.highestPrice > pc.lowestPrice && (
              <span className="text-[10px] text-surface-400 line-through ml-0.5">
                ₹{pc.highestPrice.toLocaleString('en-IN')}
              </span>
            )}
          </div>
          {pc.merchantCount > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-surface-500">
              <Store className="w-3 h-3" />
              {pc.merchantCount} store{pc.merchantCount > 1 ? 's' : ''}
            </div>
          )}
        </div>

        {/* Multi-Merchant Price Strip */}
        {topListings.length > 0 && (
          <div className="flex gap-1 mb-3">
            {topListings.map(listing => (
              <div
                key={listing.merchantId}
                className={`flex-1 flex flex-col items-center py-1.5 px-1 rounded-lg text-[10px] border transition-all ${
                  listing.isBestPrice
                    ? 'bg-success-50 border-success-200 text-success-700'
                    : 'bg-surface-50 border-surface-100 text-surface-600'
                }`}
              >
                <span className="font-bold truncate max-w-full">{listing.merchantLogo || listing.merchantName.slice(0, 6)}</span>
                <span className="font-extrabold">₹{(listing.price / 1000).toFixed(1)}k</span>
                {listing.isBestPrice && (
                  <span className="text-[8px] font-bold text-success-600 uppercase">Best</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => {
              ensureCached();
              if (isInComparison) dispatch({ type: 'REMOVE_FROM_COMPARISON', payload: product.id });
              else dispatch({ type: 'ADD_TO_COMPARISON', payload: product.id });
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
              isInComparison
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-surface-100 text-surface-700 hover:bg-primary-50 hover:text-primary-700'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            {isInComparison ? 'Added' : 'Compare'}
          </button>
          <button
            onClick={() => onViewDetails(product)}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium bg-surface-100 text-surface-700 hover:bg-surface-200 transition-all"
          >
            Details
          </button>
          {pc.bestDeal?.url && (
            <a
              href={pc.bestDeal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-xl bg-success-50 text-success-700 hover:bg-success-100 transition-all"
              title={`Buy on ${pc.bestDeal.merchantName}`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
