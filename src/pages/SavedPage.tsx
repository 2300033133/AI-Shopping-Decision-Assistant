// ============================================================
// ShopWise AI — Saved Products Page (Fixed: supports both static & API products)
// ============================================================
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getProductById } from '../data/products';
import { Product } from '../types/types';
import ProductDetails from '../components/ProductDetails';
import { EmptyState } from '../components/LoadingState';
import { Heart, ArrowLeft, BarChart3, Trash2, IndianRupee, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function SavedPage() {
  const { state, dispatch } = useApp();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Look up products from BOTH static data AND the product cache
  const savedProducts = state.savedProducts
    .map(id => getProductById(id) || state.productCache[id])
    .filter((p): p is Product => p !== undefined);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="p-2 rounded-xl bg-surface-100 text-surface-600 hover:bg-surface-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-surface-800">Saved Products</h1>
            <p className="text-sm text-surface-500 mt-0.5">
              {savedProducts.length > 0
                ? `${savedProducts.length} product${savedProducts.length > 1 ? 's' : ''} saved`
                : 'No products saved yet'}
            </p>
          </div>
        </div>
      </div>

      {savedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {savedProducts.map((product, i) => {
            const isInComparison = state.comparisonList.includes(product.id);
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl overflow-hidden shadow-soft border border-surface-100 hover:shadow-soft-lg hover:border-primary-200 transition-all duration-300 animate-fade-in-up cursor-pointer"
                style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'both' }}
              >
                {/* Image */}
                <div
                  className="relative h-40 bg-gradient-to-br from-surface-50 to-surface-100 overflow-hidden"
                  onClick={() => setSelectedProduct(product)}
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>

                <div className="p-4">
                  <p className="text-xs text-primary-600 font-semibold uppercase tracking-wider">{product.brand}</p>
                  <h3
                    className="text-sm font-bold text-surface-800 mt-0.5 line-clamp-2 cursor-pointer hover:text-primary-700"
                    onClick={() => setSelectedProduct(product)}
                  >
                    {product.name}
                  </h3>

                  <div className="flex items-center justify-between mt-2">
                    <span className="text-lg font-extrabold text-surface-900 flex items-center">
                      <IndianRupee className="w-3.5 h-3.5" />
                      {product.price.toLocaleString('en-IN')}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-yellow-500 fill-current" />
                      <span className="text-sm font-semibold text-surface-700">{product.rating}</span>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => {
                        if (isInComparison) {
                          dispatch({ type: 'REMOVE_FROM_COMPARISON', payload: product.id });
                        } else {
                          dispatch({ type: 'ADD_TO_COMPARISON', payload: product.id });
                        }
                      }}
                      className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                        isInComparison
                          ? 'bg-primary-600 text-white'
                          : 'bg-surface-100 text-surface-700 hover:bg-primary-50 hover:text-primary-700'
                      }`}
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      {isInComparison ? 'Added' : 'Compare'}
                    </button>
                    <button
                      onClick={() => dispatch({ type: 'TOGGLE_SAVE_PRODUCT', payload: product.id })}
                      className="p-2 rounded-xl bg-danger-50 text-danger-600 hover:bg-danger-100 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<Heart className="w-10 h-10" />}
          title="No saved products"
          description="Save products you like by clicking the heart icon. Your saved products will appear here for easy access."
          action={
            <div className="flex gap-3">
              <Link
                to="/"
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-600 to-accent-600 text-white font-semibold text-sm hover:shadow-glow transition-all"
              >
                Get AI Recommendations
              </Link>
              <Link
                to="/browse"
                className="px-5 py-2.5 rounded-xl bg-surface-100 text-surface-700 font-semibold text-sm hover:bg-surface-200 transition-colors"
              >
                Browse Products
              </Link>
            </div>
          }
        />
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductDetails
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
