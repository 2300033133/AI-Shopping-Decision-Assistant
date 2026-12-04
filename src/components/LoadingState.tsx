// ============================================================
// ShopWise AI — Loading State / Skeleton Components
// ============================================================

export function ProductCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl overflow-hidden shadow-soft animate-pulse">
      <div className="h-48 bg-surface-200" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-surface-200 rounded-full w-3/4" />
        <div className="h-3 bg-surface-200 rounded-full w-1/2" />
        <div className="h-3 bg-surface-200 rounded-full w-full" />
        <div className="h-3 bg-surface-200 rounded-full w-2/3" />
        <div className="flex gap-2 mt-4">
          <div className="h-8 bg-surface-200 rounded-lg flex-1" />
          <div className="h-8 bg-surface-200 rounded-lg flex-1" />
        </div>
      </div>
    </div>
  );
}

export function RecommendationSkeleton() {
  return (
    <div className="space-y-6 animate-fade-in">
      {/* Requirements skeleton */}
      <div className="bg-white rounded-2xl p-6 shadow-soft animate-pulse">
        <div className="h-5 bg-surface-200 rounded-full w-48 mb-4" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-16 bg-surface-100 rounded-xl" />
          ))}
        </div>
      </div>

      {/* Product cards skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export function AnalyzingLoader() {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative w-20 h-20 mb-6">
        {/* Outer ring */}
        <div className="absolute inset-0 rounded-full border-4 border-primary-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-600 animate-spin" />
        {/* Inner glow */}
        <div className="absolute inset-3 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 animate-pulse-soft flex items-center justify-center">
          <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
        </div>
      </div>

      <h3 className="text-lg font-semibold text-surface-800 mb-2">AI is analyzing your request...</h3>

      <div className="flex flex-col items-center gap-2 text-sm text-surface-500">
        <AnalyzingStep text="Understanding your requirements" delay={0} />
        <AnalyzingStep text="Searching product database" delay={500} />
        <AnalyzingStep text="Scoring and ranking matches" delay={1000} />
      </div>
    </div>
  );
}

function AnalyzingStep({ text, delay }: { text: string; delay: number }) {
  return (
    <div
      className="flex items-center gap-2 animate-fade-in-up"
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}
    >
      <div className="w-1.5 h-1.5 rounded-full bg-primary-500 animate-pulse-soft" />
      <span>{text}</span>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center animate-fade-in">
      <div className="w-20 h-20 rounded-2xl bg-surface-100 flex items-center justify-center mb-6 text-surface-400">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-surface-800 mb-2">{title}</h3>
      <p className="text-surface-500 max-w-md mb-6">{description}</p>
      {action}
    </div>
  );
}
