// ============================================================
// ShopWise AI — Comparison Table Component (with Winner Highlight)
// ============================================================
import { Product, ComparisonHighlight } from '../types/types';
import { X, Crown, IndianRupee, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ComparisonTableProps {
  products: Product[];
  highlights: ComparisonHighlight[];
  allSpecs: string[];
  winnerId?: string;
}

export default function ComparisonTable({ products, highlights, allSpecs, winnerId }: ComparisonTableProps) {
  const { dispatch } = useApp();

  if (products.length === 0) return null;

  const isBest = (spec: string, productId: string): boolean => {
    return highlights.some(h => h.spec === spec && h.bestProductId === productId);
  };

  const specLabels: Record<string, string> = {
    processor: 'Processor',
    ram: 'RAM',
    storage: 'Storage',
    display: 'Display',
    battery: 'Battery',
    weight: 'Weight',
    os: 'OS',
    gpu: 'GPU',
    ports: 'Ports',
    camera: 'Camera',
    charging: 'Charging',
    type: 'Type',
    driver: 'Driver',
    anc: 'Noise Cancellation',
    codec: 'Codec',
    connectivity: 'Connectivity',
    microphone: 'Microphone',
    sensors: 'Sensors',
    water: 'Water Resistance',
  };

  const importantSpecs = ['processor', 'ram', 'storage', 'display', 'battery', 'weight', 'camera', 'charging', 'os', 'gpu', 'anc', 'type', 'driver', 'sensors', 'water', 'connectivity', 'ports', 'codec', 'microphone'];
  const orderedSpecs = importantSpecs.filter(s => allSpecs.includes(s));
  const remaining = allSpecs.filter(s => !importantSpecs.includes(s));
  const finalSpecs = [...orderedSpecs, ...remaining];

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden animate-fade-in-up">
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Header — Product cards */}
          <thead>
            <tr className="bg-surface-50/50">
              <th className="p-4 text-left text-sm font-semibold text-surface-500 min-w-[140px] sticky left-0 bg-surface-50/50 backdrop-blur-sm z-10">
                Specification
              </th>
              {products.map(product => {
                const isWinner = winnerId === product.id;
                return (
                  <th
                    key={product.id}
                    className={`p-4 min-w-[200px] relative ${isWinner ? 'bg-primary-50/60' : ''}`}
                  >
                    {/* Winner badge on column */}
                    {isWinner && (
                      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                        <div className="flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-primary-600 to-accent-600 text-white text-[10px] font-bold shadow-glow uppercase tracking-wider">
                          <Trophy className="w-3 h-3" />
                          AI Pick
                        </div>
                      </div>
                    )}

                    <div className="relative">
                      <button
                        onClick={() => dispatch({ type: 'REMOVE_FROM_COMPARISON', payload: product.id })}
                        className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-surface-200 hover:bg-danger-100 text-surface-500 hover:text-danger-600 flex items-center justify-center transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                      <div className="flex flex-col items-center gap-2">
                        <div className={`relative ${isWinner ? 'ring-3 ring-primary-400 ring-offset-2 rounded-xl' : ''}`}>
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-16 h-16 rounded-xl object-cover shadow-sm"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                          {isWinner && (
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary-600 flex items-center justify-center shadow-md">
                              <Trophy className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-primary-600 font-semibold">{product.brand}</p>
                          <p className={`text-sm font-bold line-clamp-2 ${isWinner ? 'text-primary-800' : 'text-surface-800'}`}>
                            {product.name}
                          </p>
                          {isWinner && (
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-[9px] font-bold uppercase tracking-wider">
                              ✨ Recommended
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-surface-100">
            {/* Price row */}
            <tr className="bg-primary-50/30">
              <td className="p-4 text-sm font-semibold text-surface-700 sticky left-0 bg-primary-50/30 backdrop-blur-sm flex items-center gap-1.5">
                <IndianRupee className="w-3.5 h-3.5" /> Price
              </td>
              {products.map(product => {
                const best = isBest('Price', product.id);
                const isWinner = winnerId === product.id;
                return (
                  <td key={product.id} className={`p-4 text-center ${isWinner ? 'bg-primary-50/40' : ''}`}>
                    <span className={`text-lg font-bold ${best ? 'text-success-600' : 'text-surface-800'}`}>
                      ₹{product.price.toLocaleString('en-IN')}
                    </span>
                    {best && <Crown className="w-4 h-4 text-success-500 inline-block ml-1" />}
                  </td>
                );
              })}
            </tr>

            {/* Rating row */}
            <tr>
              <td className="p-4 text-sm font-semibold text-surface-700 sticky left-0 bg-white backdrop-blur-sm">
                Rating
              </td>
              {products.map(product => {
                const best = isBest('Rating', product.id);
                const isWinner = winnerId === product.id;
                return (
                  <td key={product.id} className={`p-4 text-center ${isWinner ? 'bg-primary-50/20' : ''}`}>
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${best ? 'bg-success-50 text-success-700' : 'bg-surface-50 text-surface-700'}`}>
                      <span className="text-yellow-500">★</span>
                      <span className="font-bold">{product.rating}</span>
                      <span className="text-xs text-surface-400">({product.reviewCount.toLocaleString()})</span>
                      {best && <Crown className="w-3.5 h-3.5 text-success-500" />}
                    </div>
                  </td>
                );
              })}
            </tr>

            {/* Spec rows */}
            {finalSpecs.map((spec, i) => (
              <tr key={spec} className={i % 2 === 0 ? 'bg-surface-50/30' : ''}>
                <td className={`p-4 text-sm font-semibold text-surface-700 sticky left-0 ${i % 2 === 0 ? 'bg-surface-50/30' : 'bg-white'} backdrop-blur-sm`}>
                  {specLabels[spec] || spec.charAt(0).toUpperCase() + spec.slice(1)}
                </td>
                {products.map(product => {
                  const val = product.specs[spec];
                  const best = isBest(spec.charAt(0).toUpperCase() + spec.slice(1), product.id);
                  const isWinner = winnerId === product.id;
                  return (
                    <td key={product.id} className={`p-4 text-center ${isWinner ? 'bg-primary-50/20' : ''}`}>
                      <span className={`text-sm ${best ? 'font-bold text-success-700' : 'text-surface-600'}`}>
                        {val !== undefined ? String(val) : '—'}
                      </span>
                      {best && <Crown className="w-3 h-3 text-success-500 inline-block ml-1" />}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Pros row */}
            <tr className="bg-success-50/30">
              <td className="p-4 text-sm font-semibold text-success-700 sticky left-0 bg-success-50/30 backdrop-blur-sm">
                Pros
              </td>
              {products.map(product => {
                const isWinner = winnerId === product.id;
                return (
                  <td key={product.id} className={`p-4 ${isWinner ? 'bg-primary-50/20' : ''}`}>
                    <ul className="space-y-1">
                      {product.pros.map((pro, i) => (
                        <li key={i} className="text-xs text-success-700 flex items-start gap-1">
                          <span className="text-success-500 mt-0.5">✓</span>
                          {pro}
                        </li>
                      ))}
                    </ul>
                  </td>
                );
              })}
            </tr>

            {/* Cons row */}
            <tr className="bg-danger-50/30">
              <td className="p-4 text-sm font-semibold text-danger-700 sticky left-0 bg-danger-50/30 backdrop-blur-sm">
                Cons
              </td>
              {products.map(product => {
                const isWinner = winnerId === product.id;
                return (
                  <td key={product.id} className={`p-4 ${isWinner ? 'bg-primary-50/20' : ''}`}>
                    <ul className="space-y-1">
                      {product.cons.map((con, i) => (
                        <li key={i} className="text-xs text-danger-700 flex items-start gap-1">
                          <span className="text-danger-500 mt-0.5">✗</span>
                          {con}
                        </li>
                      ))}
                    </ul>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
