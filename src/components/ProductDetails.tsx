// ============================================================
// ShopWise AI — Product Details Modal
// ============================================================
import { Product } from '../types/types';
import { X, Heart, BarChart3, Check, Star, IndianRupee, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ProductDetailsProps {
  product: Product;
  onClose: () => void;
}

export default function ProductDetails({ product, onClose }: ProductDetailsProps) {
  const { state, dispatch } = useApp();
  const isSaved = state.savedProducts.includes(product.id);
  const isInComparison = state.comparisonList.includes(product.id);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 bg-surface-900/50 backdrop-blur-sm" />

      {/* Modal */}
      <div
        className="relative bg-white rounded-2xl shadow-soft-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto animate-scale-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-surface-100 hover:bg-surface-200 flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4 text-surface-600" />
        </button>

        {/* Image */}
        <div className="relative h-64 bg-gradient-to-br from-surface-100 to-surface-50 rounded-t-2xl overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="text-sm text-primary-600 font-semibold uppercase tracking-wider mb-1">{product.brand}</p>
              <h2 className="text-2xl font-bold text-surface-900">{product.name}</h2>
              <div className="flex items-center gap-2 mt-2">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map(i => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i <= Math.floor(product.rating) ? 'text-yellow-500 fill-current' : 'text-surface-300'}`}
                    />
                  ))}
                </div>
                <span className="text-sm font-semibold text-surface-700">{product.rating}</span>
                <span className="text-sm text-surface-400">({product.reviewCount.toLocaleString()} reviews)</span>
              </div>
            </div>
            <div className="text-right">
              <span className="text-3xl font-extrabold text-surface-900 flex items-center">
                <IndianRupee className="w-6 h-6" />
                {product.price.toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-surface-600 leading-relaxed mb-6">{product.description}</p>

          {/* Specifications */}
          <div className="mb-6">
            <h3 className="text-sm font-semibold text-surface-700 uppercase tracking-wider mb-3">Specifications</h3>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(product.specs).map(([key, val]) => (
                <div key={key} className="p-3 rounded-xl bg-surface-50 border border-surface-100">
                  <p className="text-[10px] text-surface-400 uppercase tracking-wider font-medium">{key}</p>
                  <p className="text-sm font-semibold text-surface-800">{String(val)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Pros & Cons */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <h3 className="text-sm font-semibold text-success-700 mb-2">Pros</h3>
              <ul className="space-y-1.5">
                {product.pros.map((pro, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-sm text-surface-600">
                    <Check className="w-4 h-4 text-success-500 mt-0.5 shrink-0" />
                    {pro}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-danger-700 mb-2">Cons</h3>
              <ul className="space-y-1.5">
                {product.cons.map((con, i) => (
                  <li key={i} className="flex items-start gap-1.5 text-sm text-surface-600">
                    <X className="w-4 h-4 text-danger-400 mt-0.5 shrink-0" />
                    {con}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (isInComparison) {
                  dispatch({ type: 'REMOVE_FROM_COMPARISON', payload: product.id });
                } else {
                  dispatch({ type: 'ADD_TO_COMPARISON', payload: product.id });
                }
              }}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isInComparison
                  ? 'bg-primary-600 text-white shadow-md'
                  : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              {isInComparison ? 'Added to Compare' : 'Add to Compare'}
            </button>
            <button
              onClick={() => dispatch({ type: 'TOGGLE_SAVE_PRODUCT', payload: product.id })}
              className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                isSaved
                  ? 'bg-danger-50 text-danger-600'
                  : 'bg-surface-100 text-surface-700 hover:bg-danger-50 hover:text-danger-600'
              }`}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <a
              href="#"
              className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-surface-100 text-surface-700 hover:bg-surface-200 text-sm font-semibold transition-all"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
