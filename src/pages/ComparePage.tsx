// ============================================================
// ShopWise AI — Compare Page (with AI Verdict)
// ============================================================
import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getComparisonData } from '../services/productService';
import ComparisonTable from '../components/ComparisonTable';
import { EmptyState } from '../components/LoadingState';
import { BarChart3, Trash2, ArrowLeft, Sparkles, Trophy, TrendingUp, IndianRupee, Star, Zap, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product } from '../types/types';

/** AI analysis logic — determines the "best" product and generates a verdict */
function generateAIVerdict(products: Product[]) {
  if (products.length < 2) return null;

  // Score each product across multiple dimensions
  const scored = products.map(product => {
    let score = 0;
    const reasons: string[] = [];

    // Price (lower = better, max 25 pts)
    const prices = products.map(p => p.price);
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;
    const priceScore = Math.round(((maxPrice - product.price) / priceRange) * 25);
    score += priceScore;
    if (product.price === minPrice) reasons.push('most affordable');

    // Rating (higher = better, max 25 pts)
    const ratings = products.map(p => p.rating);
    const maxRating = Math.max(...ratings);
    const ratingScore = Math.round((product.rating / 5) * 25);
    score += ratingScore;
    if (product.rating === maxRating) reasons.push('highest rated');

    // Review count (more = more trusted, max 10 pts)
    const reviews = products.map(p => p.reviewCount);
    const maxReviews = Math.max(...reviews);
    const reviewScore = maxReviews > 0 ? Math.round((product.reviewCount / maxReviews) * 10) : 5;
    score += reviewScore;
    if (product.reviewCount === maxReviews && maxReviews > 100) reasons.push('most reviewed');

    // Pros vs cons balance (max 20 pts)
    const prosConsScore = Math.min(20, Math.round(((product.pros.length - product.cons.length + 3) / 6) * 20));
    score += prosConsScore;
    if (product.pros.length > product.cons.length + 2) reasons.push('fewest trade-offs');

    // Specs quality (max 20 pts)
    let specScore = 10;
    const specs = product.specs;
    const ramStr = String(specs.ram || '').toLowerCase();
    const ramMatch = ramStr.match(/(\d+)\s*gb/);
    if (ramMatch && parseInt(ramMatch[1]) >= 16) specScore += 4;
    const procStr = String(specs.processor || '').toLowerCase();
    if (procStr.includes('i7') || procStr.includes('i9') || procStr.includes('m2') || procStr.includes('m3') || procStr.includes('ryzen 7') || procStr.includes('ryzen 9')) specScore += 3;
    const battStr = String(specs.battery || '').toLowerCase();
    const hoursMatch = battStr.match(/(\d+)\s*h/);
    if (hoursMatch && parseInt(hoursMatch[1]) >= 8) specScore += 3;
    if (product.tags.length > 3) reasons.push('versatile feature set');
    score += Math.min(20, specScore);

    return { product, score, reasons: reasons.slice(0, 3) };
  });

  scored.sort((a, b) => b.score - a.score);
  const winner = scored[0];
  const runnerUp = scored[1];
  const scoreDiff = winner.score - runnerUp.score;

  // Determine confidence level
  let confidence: 'strong' | 'moderate' | 'close';
  if (scoreDiff >= 15) confidence = 'strong';
  else if (scoreDiff >= 5) confidence = 'moderate';
  else confidence = 'close';

  // Build verdict text
  let verdictText = '';
  if (confidence === 'strong') {
    verdictText = `The **${winner.product.name}** is the clear winner in this comparison. `;
  } else if (confidence === 'moderate') {
    verdictText = `The **${winner.product.name}** edges ahead as the better choice. `;
  } else {
    verdictText = `Both products are excellent, but the **${winner.product.name}** has a slight edge. `;
  }

  if (winner.reasons.length > 0) {
    verdictText += `It's ${winner.reasons.join(', ')}. `;
  }

  // Add price context
  if (winner.product.price < runnerUp.product.price) {
    const savings = runnerUp.product.price - winner.product.price;
    verdictText += `You'll also save ₹${savings.toLocaleString('en-IN')} compared to the ${runnerUp.product.name}.`;
  } else if (winner.product.price > runnerUp.product.price) {
    const extra = winner.product.price - runnerUp.product.price;
    verdictText += `It costs ₹${extra.toLocaleString('en-IN')} more, but the superior specs and ratings justify the investment.`;
  }

  // Category-specific tips
  const category = winner.product.category;
  let tip = '';
  if (category.includes('laptop')) tip = '💡 Tip: Check for student discounts and exchange offers to save more.';
  else if (category.includes('phone') || category.includes('smartphone')) tip = '💡 Tip: Wait for flash sales on Flipkart/Amazon for better prices.';
  else if (category.includes('headphone')) tip = '💡 Tip: Test audio quality in-store before buying online at a lower price.';
  else tip = '💡 Tip: Compare warranty policies before making your final decision.';

  return {
    winnerId: winner.product.id,
    winnerName: winner.product.name,
    winnerBrand: winner.product.brand,
    winnerScore: winner.score,
    runnerUpName: runnerUp.product.name,
    runnerUpScore: runnerUp.score,
    confidence,
    verdictText,
    tip,
    scores: scored.map(s => ({ id: s.product.id, name: s.product.name, score: s.score, reasons: s.reasons })),
  };
}

export default function ComparePage() {
  const { state, dispatch } = useApp();
  const { products, highlights, allSpecs } = getComparisonData(state.comparisonList, state.productCache);

  const aiVerdict = useMemo(() => generateAIVerdict(products), [products]);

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
            <h1 className="text-2xl font-bold text-surface-800">Product Comparison</h1>
            <p className="text-sm text-surface-500 mt-0.5">
              {products.length > 0
                ? `Comparing ${products.length} products side-by-side`
                : 'Select products to compare'}
            </p>
          </div>
        </div>

        {products.length > 0 && (
          <button
            onClick={() => dispatch({ type: 'CLEAR_COMPARISON' })}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-danger-600 bg-danger-50 hover:bg-danger-100 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>

      {/* AI Verdict Banner */}
      {aiVerdict && products.length >= 2 && (
        <div className="mb-8 animate-fade-in-up" style={{ animationDelay: '200ms', animationFillMode: 'both' }}>
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 via-accent-600 to-primary-700 shadow-glow">
            {/* Background decoration */}
            <div className="absolute inset-0 opacity-10">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -translate-y-1/2 translate-x-1/4" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full translate-y-1/2 -translate-x-1/4" />
            </div>

            <div className="relative p-6">
              {/* Header */}
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <h2 className="text-lg font-bold text-white">AI Recommendation</h2>
                <span className={`ml-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  aiVerdict.confidence === 'strong'
                    ? 'bg-green-400/20 text-green-100'
                    : aiVerdict.confidence === 'moderate'
                    ? 'bg-yellow-400/20 text-yellow-100'
                    : 'bg-white/20 text-white/80'
                }`}>
                  {aiVerdict.confidence === 'strong' ? '🏆 Clear Winner' : aiVerdict.confidence === 'moderate' ? '✅ Recommended' : '🤝 Close Call'}
                </span>
              </div>

              {/* Winner Card */}
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Main verdict */}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                      <Trophy className="w-6 h-6 text-yellow-300" />
                    </div>
                    <div>
                      <p className="text-white/70 text-xs font-medium uppercase tracking-wider">Best Pick</p>
                      <p className="text-white text-xl font-extrabold">{aiVerdict.winnerName}</p>
                      <p className="text-white/60 text-xs">{aiVerdict.winnerBrand}</p>
                    </div>
                  </div>

                  <p className="text-white/90 text-sm leading-relaxed mb-3">
                    {aiVerdict.verdictText.replace(/\*\*/g, '')}
                  </p>

                  <p className="text-white/60 text-xs italic">{aiVerdict.tip}</p>
                </div>

                {/* Score comparison */}
                <div className="lg:w-72 shrink-0">
                  <p className="text-white/70 text-[10px] font-semibold uppercase tracking-wider mb-2">AI Score Breakdown</p>
                  <div className="space-y-2">
                    {aiVerdict.scores.map((s, idx) => (
                      <div key={s.id} className="flex items-center gap-3">
                        <div className="flex items-center gap-2 w-28 shrink-0">
                          {idx === 0 && <Trophy className="w-3.5 h-3.5 text-yellow-300 shrink-0" />}
                          {idx === 1 && <Star className="w-3.5 h-3.5 text-white/50 shrink-0" />}
                          {idx > 1 && <div className="w-3.5" />}
                          <span className={`text-xs truncate ${idx === 0 ? 'text-white font-bold' : 'text-white/60'}`}>
                            {s.name.split(' ').slice(0, 2).join(' ')}
                          </span>
                        </div>
                        <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 ${
                              idx === 0 ? 'bg-yellow-400' : 'bg-white/30'
                            }`}
                            style={{ width: `${s.score}%` }}
                          />
                        </div>
                        <span className={`text-xs font-bold w-8 text-right ${idx === 0 ? 'text-yellow-300' : 'text-white/50'}`}>
                          {s.score}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Quick wins for winner */}
                  {aiVerdict.scores[0].reasons.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {aiVerdict.scores[0].reasons.map(reason => (
                        <span key={reason} className="px-2 py-0.5 rounded-full bg-white/15 text-white/80 text-[10px] font-medium">
                          {reason}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Table or Empty State */}
      {products.length > 0 ? (
        <ComparisonTable
          products={products}
          highlights={highlights}
          allSpecs={allSpecs}
          winnerId={aiVerdict?.winnerId}
        />
      ) : (
        <EmptyState
          icon={<BarChart3 className="w-10 h-10" />}
          title="No products to compare"
          description="Add products to your comparison list from the recommendations page or browse page. You can compare up to 4 products side-by-side."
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
    </div>
  );
}
