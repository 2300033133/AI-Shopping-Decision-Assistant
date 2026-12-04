// ============================================================
// ShopWise AI — Recommendation List Component
// ============================================================
import { Recommendation } from '../types/types';
import ProductCard from './ProductCard';
import { Sparkles } from 'lucide-react';

interface RecommendationListProps {
  recommendations: Recommendation[];
}

export default function RecommendationList({ recommendations }: RecommendationListProps) {
  if (recommendations.length === 0) return null;

  return (
    <section className="animate-fade-in-up">
      <div className="flex items-center gap-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-xl font-bold text-surface-800">
          AI Recommendations
        </h2>
        <span className="ml-2 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary-700 text-xs font-semibold">
          {recommendations.length} products
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {recommendations.map((rec, i) => (
          <ProductCard key={rec.product.id} recommendation={rec} index={i} />
        ))}
      </div>
    </section>
  );
}
