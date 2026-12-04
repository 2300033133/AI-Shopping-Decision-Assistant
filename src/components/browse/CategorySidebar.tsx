// ============================================================
// ShopWise AI — Category Sidebar (Collapsible Tree)
// ============================================================
import { useState, useEffect } from 'react';
import { ChevronDown, ChevronRight, Layers } from 'lucide-react';
import { fetchCategories, CategoryNode } from '../../services/api';

interface CategorySidebarProps {
  activeCategory: string;
  onSelect: (slug: string) => void;
}

export default function CategorySidebar({ activeCategory, onSelect }: CategorySidebarProps) {
  const [categories, setCategories] = useState<CategoryNode[]>([]);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories()
      .then(cats => {
        setCategories(cats);
        // Auto-expand the parent that contains the active category
        for (const cat of cats) {
          if (cat.children.some(c => c.slug === activeCategory)) {
            setExpanded(prev => new Set(prev).add(cat.slug));
          }
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const toggle = (slug: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const totalCount = categories.reduce((sum, c) => sum + c.productCount, 0);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow-soft border border-surface-100 p-4 animate-pulse">
        <div className="h-5 bg-surface-200 rounded w-32 mb-4" />
        {[1, 2, 3, 4, 5].map(i => (
          <div key={i} className="h-4 bg-surface-100 rounded w-full mb-3" />
        ))}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden">
      <div className="p-4 border-b border-surface-100 bg-gradient-to-r from-primary-50/50 to-accent-50/50">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <Layers className="w-3.5 h-3.5 text-white" />
          </div>
          <h3 className="text-sm font-bold text-surface-800">Categories</h3>
        </div>
      </div>

      <div className="p-2">
        {/* All Categories */}
        <button
          onClick={() => onSelect('all')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-all ${
            activeCategory === 'all'
              ? 'bg-primary-50 text-primary-700 font-semibold'
              : 'text-surface-600 hover:bg-surface-50'
          }`}
        >
          <span>All Categories</span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${
            activeCategory === 'all' ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-500'
          }`}>
            {totalCount}
          </span>
        </button>

        {/* Category Tree */}
        {categories.map(cat => {
          const isExpanded = expanded.has(cat.slug);
          const isActive = activeCategory === cat.slug;
          const hasActiveChild = cat.children.some(c => c.slug === activeCategory);

          return (
            <div key={cat.id} className="mt-0.5">
              <div className="flex items-center">
                <button
                  onClick={() => toggle(cat.slug)}
                  className="p-1 text-surface-400 hover:text-surface-600 shrink-0"
                >
                  {cat.children.length > 0 ? (
                    isExpanded
                      ? <ChevronDown className="w-3.5 h-3.5" />
                      : <ChevronRight className="w-3.5 h-3.5" />
                  ) : <div className="w-3.5" />}
                </button>
                <button
                  onClick={() => onSelect(cat.slug)}
                  className={`flex-1 flex items-center justify-between px-2 py-1.5 rounded-lg text-sm transition-all ${
                    isActive || hasActiveChild
                      ? 'bg-primary-50 text-primary-700 font-semibold'
                      : 'text-surface-700 hover:bg-surface-50'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {cat.icon && <span className="text-xs">{cat.icon}</span>}
                    {cat.name}
                  </span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-500'
                  }`}>
                    {cat.productCount}
                  </span>
                </button>
              </div>

              {/* Children */}
              {isExpanded && cat.children.length > 0 && (
                <div className="ml-6 mt-0.5 space-y-0.5 animate-fade-in">
                  {cat.children.map(child => (
                    <button
                      key={child.id}
                      onClick={() => onSelect(child.slug)}
                      className={`w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs transition-all ${
                        activeCategory === child.slug
                          ? 'bg-primary-50 text-primary-700 font-semibold'
                          : 'text-surface-600 hover:bg-surface-50'
                      }`}
                    >
                      <span className="flex items-center gap-1.5">
                        {child.icon && <span>{child.icon}</span>}
                        {child.name}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        activeCategory === child.slug ? 'bg-primary-100 text-primary-700' : 'bg-surface-100 text-surface-500'
                      }`}>
                        {child.productCount}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
