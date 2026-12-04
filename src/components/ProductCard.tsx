// ============================================================
// ShopWise AI — Product Card Component
// ============================================================
import { useState } from 'react';
import { Heart, BarChart3, Check, X, Award, Info, IndianRupee } from 'lucide-react';
import { Recommendation } from '../types/types';
import { useApp } from '../context/AppContext';
import MatchScore from './MatchScore';

interface ProductCardProps {
  recommendation: Recommendation;
  index: number;
}

const badgeColors: Record<string, string> = {
  'Best Overall': 'from-amber-500 to-orange-500',
  'Best Budget': 'from-emerald-500 to-green-500',
  'Best Performance': 'from-blue-500 to-indigo-500',
  'Best Value': 'from-violet-500 to-purple-500',
  'Best for Your Needs': 'from-pink-500 to-rose-500',
};

export default function ProductCard({ recommendation, index }: ProductCardProps) {
  const { product, matchScore, whyRecommended, badge, budgetStatus } = recommendation;
  const { state, dispatch } = useApp();
  const [showDetails, setShowDetails] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isSaved = state.savedProducts.includes(product.id);
  const isInComparison = state.comparisonList.includes(product.id);

  return (
    <div
      className="group relative bg-white rounded-2xl overflow-hidden shadow-soft hover:shadow-soft-lg border border-surface-100 hover:border-primary-200 transition-all duration-300 animate-fade-in-up flex flex-col"
      style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'both' }}
    >
      {/* Badge */}
      {badge && (
        <div className={`absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-gradient-to-r ${badgeColors[badge]} text-white text-xs font-bold shadow-md flex items-center gap-1`}>
          <Award className="w-3 h-3" />
          {badge}
        </div>
      )}

      {/* Save Button */}
      <button
        onClick={() => dispatch({ type: 'TOGGLE_SAVE_PRODUCT', payload: product.id })}
        className={`absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
          isSaved
            ? 'bg-danger-500 text-white shadow-md'
            : 'bg-white/80 backdrop-blur-sm text-surface-400 hover:text-danger-500 shadow-sm'
        }`}
      >
        <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
      </button>

      {/* Product Image */}
      <div className="relative h-48 bg-gradient-to-br from-surface-50 to-surface-100 overflow-hidden">
        {!imgError ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-surface-300">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-xl bg-surface-200 flex items-center justify-center">
                <Info className="w-8 h-8" />
              </div>
              <span className="text-xs">{product.category}</span>
            </div>
          </div>
        )}

        {/* Match Score Overlay */}
        <div className="absolute bottom-3 right-3">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl p-1 shadow-md">
            <MatchScore score={matchScore} size="sm" showLabel={false} />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        {/* Brand & Rating */}
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-primary-600 font-semibold uppercase tracking-wider">{product.brand}</span>
          <div className="flex items-center gap-1">
            <span className="text-yellow-500">★</span>
            <span className="text-sm font-semibold text-surface-700">{product.rating}</span>
            <span className="text-xs text-surface-400">({product.reviewCount.toLocaleString()})</span>
          </div>
        </div>

        {/* Name */}
        <h3 className="text-base font-bold text-surface-800 mb-2 line-clamp-2 group-hover:text-primary-700 transition-colors">
          {product.name}
        </h3>

        {/* Price & Budget Status */}
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl font-extrabold text-surface-900 flex items-center">
            <IndianRupee className="w-4 h-4" />
            {product.price.toLocaleString('en-IN')}
          </span>
          {budgetStatus.withinBudget ? (
            <span className="text-xs px-2 py-0.5 rounded-full bg-success-50 text-success-600 font-medium">
              ₹{budgetStatus.difference.toLocaleString('en-IN')} under budget
            </span>
          ) : budgetStatus.difference !== 0 ? (
            <span className="text-xs px-2 py-0.5 rounded-full bg-danger-50 text-danger-600 font-medium">
              ₹{Math.abs(budgetStatus.difference).toLocaleString('en-IN')} over
            </span>
          ) : null}
        </div>

        {/* Key Specs */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {Object.entries(product.specs).slice(0, 4).map(([key, val]) => (
            <span key={key} className="px-2 py-0.5 rounded-md bg-surface-50 text-surface-600 text-[11px] font-medium border border-surface-100">
              {String(val).length > 20 ? String(val).slice(0, 20) + '…' : String(val)}
            </span>
          ))}
        </div>

        {/* Pros & Cons (collapsed by default) */}
        <div className="flex-1">
          <div className="space-y-1 mb-2">
            {product.pros.slice(0, 2).map((pro, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-surface-600">
                <Check className="w-3.5 h-3.5 text-success-500 mt-0.5 shrink-0" />
                <span className="line-clamp-1">{pro}</span>
              </div>
            ))}
            {product.cons.slice(0, 1).map((con, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-surface-600">
                <X className="w-3.5 h-3.5 text-danger-400 mt-0.5 shrink-0" />
                <span className="line-clamp-1">{con}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Why Recommended */}
        {!showDetails && (
          <button
            onClick={() => setShowDetails(true)}
            className="text-xs text-primary-600 hover:text-primary-700 font-medium mb-3 text-left"
          >
            Why is this recommended? →
          </button>
        )}

        {showDetails && (
          <div className="mb-3 p-3 rounded-xl bg-primary-50/50 border border-primary-100 animate-fade-in">
            <p className="text-xs text-primary-800 leading-relaxed">
              <span className="font-semibold">Why we recommend this: </span>
              {whyRecommended}
            </p>
            <button
              onClick={() => setShowDetails(false)}
              className="text-xs text-primary-600 font-medium mt-1"
            >
              Show less
            </button>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-auto">
          <button
            onClick={() => {
              if (isInComparison) {
                dispatch({ type: 'REMOVE_FROM_COMPARISON', payload: product.id });
              } else {
                dispatch({ type: 'ADD_TO_COMPARISON', payload: product.id });
              }
            }}
            className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isInComparison
                ? 'bg-primary-600 text-white shadow-md'
                : 'bg-surface-100 text-surface-700 hover:bg-primary-50 hover:text-primary-700'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            {isInComparison ? 'Added' : 'Compare'}
          </button>
          <button
            onClick={() => dispatch({ type: 'TOGGLE_SAVE_PRODUCT', payload: product.id })}
            className={`px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
              isSaved
                ? 'bg-danger-50 text-danger-600'
                : 'bg-surface-100 text-surface-700 hover:bg-danger-50 hover:text-danger-600'
            }`}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
}
