// ============================================================
// ShopWise AI — Requirement Card Component
// ============================================================
import { UserRequirements } from '../types/types';
import {
  Tag,
  IndianRupee,
  Target,
  Star,
  ThumbsDown,
  Gauge,
} from 'lucide-react';

interface RequirementCardProps {
  requirements: UserRequirements;
}

export default function RequirementCard({ requirements }: RequirementCardProps) {
  const priorityColor = {
    high: 'bg-danger-50 text-danger-600 border-danger-200',
    medium: 'bg-warning-50 text-warning-600 border-warning-200',
    low: 'bg-surface-50 text-surface-500 border-surface-200',
  };

  const items = [
    {
      icon: Tag,
      label: 'Category',
      value: requirements.category
        ? requirements.category.charAt(0).toUpperCase() + requirements.category.slice(1)
        : 'All categories',
      color: 'text-primary-600 bg-primary-50',
    },
    {
      icon: IndianRupee,
      label: 'Budget',
      value: requirements.budget
        ? `₹${requirements.budget.toLocaleString('en-IN')}`
        : 'Flexible',
      color: 'text-success-600 bg-success-50',
    },
    {
      icon: Target,
      label: 'Use Case',
      value: requirements.primaryUseCase.length > 0
        ? requirements.primaryUseCase.map(u => u.charAt(0).toUpperCase() + u.slice(1)).join(', ')
        : 'General',
      color: 'text-accent-600 bg-accent-50',
    },
    {
      icon: Star,
      label: 'Key Features',
      value: requirements.importantFeatures.length > 0
        ? requirements.importantFeatures.map(f => f.charAt(0).toUpperCase() + f.slice(1)).join(', ')
        : 'None specified',
      color: 'text-warning-600 bg-warning-50',
    },
  ];

  const highPriorities = Object.entries(requirements.priorities)
    .filter(([, level]) => level === 'high')
    .map(([key]) => key);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-soft border border-surface-100 animate-fade-in-up">
      <div className="flex items-center gap-2 mb-5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
          <Gauge className="w-4 h-4 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-surface-800">Your Requirements</h3>
      </div>

      {/* Requirements Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="p-3 rounded-xl bg-surface-50 border border-surface-100">
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-6 h-6 rounded-md ${item.color} flex items-center justify-center`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs text-surface-400 font-medium">{item.label}</span>
              </div>
              <p className="text-sm font-semibold text-surface-800 truncate">{item.value}</p>
            </div>
          );
        })}
      </div>

      {/* Brands & Avoid */}
      {(requirements.preferredBrands.length > 0 || requirements.avoidFeatures.length > 0) && (
        <div className="flex flex-wrap gap-3 mb-4">
          {requirements.preferredBrands.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs">
              <Star className="w-3.5 h-3.5 text-primary-500" />
              <span className="text-surface-500">Preferred:</span>
              {requirements.preferredBrands.map(b => (
                <span key={b} className="px-2 py-0.5 rounded-full bg-primary-50 text-primary-700 font-medium">
                  {b.charAt(0).toUpperCase() + b.slice(1)}
                </span>
              ))}
            </div>
          )}
          {requirements.avoidFeatures.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs">
              <ThumbsDown className="w-3.5 h-3.5 text-danger-500" />
              <span className="text-surface-500">Avoid:</span>
              {requirements.avoidFeatures.map(f => (
                <span key={f} className="px-2 py-0.5 rounded-full bg-danger-50 text-danger-700 font-medium">
                  {f}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Priority Tags */}
      {highPriorities.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-surface-400 font-medium">Top Priorities:</span>
          {highPriorities.map(p => (
            <span
              key={p}
              className={`px-2 py-0.5 rounded-full text-xs font-medium border ${priorityColor.high}`}
            >
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
