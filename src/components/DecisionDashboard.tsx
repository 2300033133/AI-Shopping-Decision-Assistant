// ============================================================
// ShopWise AI — Decision Dashboard Component
// ============================================================
import { Recommendation, UserRequirements } from '../types/types';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { BarChart3 } from 'lucide-react';

interface DecisionDashboardProps {
  recommendation: Recommendation;
  requirements: UserRequirements;
}

export default function DecisionDashboard({ recommendation, requirements }: DecisionDashboardProps) {
  const { matchBreakdown } = recommendation;

  // Radar chart data
  const radarData = [
    { subject: 'Budget', score: matchBreakdown.budget, fullMark: 100 },
    { subject: 'Performance', score: matchBreakdown.performance, fullMark: 100 },
    { subject: 'Battery', score: matchBreakdown.battery, fullMark: 100 },
    { subject: 'Weight', score: matchBreakdown.weight, fullMark: 100 },
    { subject: 'Display', score: matchBreakdown.display, fullMark: 100 },
    { subject: 'Features', score: matchBreakdown.features, fullMark: 100 },
  ];

  // Bar chart data for match breakdown
  const barData = [
    { name: 'Budget', score: matchBreakdown.budget },
    { name: 'Performance', score: matchBreakdown.performance },
    { name: 'Battery', score: matchBreakdown.battery },
    { name: 'Weight', score: matchBreakdown.weight },
    { name: 'Display', score: matchBreakdown.display },
    { name: 'Features', score: matchBreakdown.features },
  ];

  const getBarColor = (score: number) => {
    if (score >= 90) return '#22c55e';
    if (score >= 75) return '#6366f1';
    if (score >= 60) return '#f59e0b';
    return '#ef4444';
  };

  // Priority display
  const priorityItems = Object.entries(requirements.priorities)
    .filter(([key]) => ['budget', 'performance', 'battery', 'weight', 'display', 'camera', 'storage', 'buildQuality'].includes(key))
    .map(([key, level]) => ({
      name: key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1'),
      level,
      percentage: level === 'high' ? 100 : level === 'medium' ? 60 : 30,
      color: level === 'high' ? 'bg-primary-500' : level === 'medium' ? 'bg-warning-400' : 'bg-surface-300',
      bgColor: level === 'high' ? 'bg-primary-100' : level === 'medium' ? 'bg-warning-100' : 'bg-surface-100',
      textColor: level === 'high' ? 'text-primary-700' : level === 'medium' ? 'text-warning-700' : 'text-surface-500',
    }));

  return (
    <div className="bg-white rounded-2xl shadow-soft border border-surface-100 overflow-hidden animate-fade-in-up">
      <div className="p-6 border-b border-surface-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <BarChart3 className="w-4 h-4 text-white" />
          </div>
          <h3 className="text-lg font-bold text-surface-800">Decision Dashboard</h3>
        </div>
        <p className="text-sm text-surface-500 mt-1">
          Visual analysis of why <span className="font-semibold text-primary-600">{recommendation.product.name}</span> matches your needs
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:divide-x divide-surface-100">
        {/* Left — Your Priorities */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-surface-700 mb-4 uppercase tracking-wider">Your Priorities</h4>
          <div className="space-y-3">
            {priorityItems.map(item => (
              <div key={item.name} className="flex items-center gap-3">
                <span className="text-sm text-surface-600 w-24 shrink-0 text-right">{item.name}</span>
                <div className={`flex-1 h-3 rounded-full ${item.bgColor} overflow-hidden`}>
                  <div
                    className={`h-full rounded-full ${item.color} transition-all duration-1000 ease-out`}
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className={`text-xs font-semibold w-14 ${item.textColor}`}>
                  {item.level.charAt(0).toUpperCase() + item.level.slice(1)}
                </span>
              </div>
            ))}
          </div>

          {requirements.budget && (
            <div className="mt-6 p-4 rounded-xl bg-surface-50 border border-surface-100">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-surface-500 font-medium">Budget</span>
                <span className="text-sm font-bold text-surface-800">
                  ₹{requirements.budget.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-surface-500 font-medium">Product Price</span>
                <span className="text-sm font-bold text-surface-800">
                  ₹{recommendation.product.price.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="border-t border-surface-200 mt-2 pt-2 flex items-center justify-between">
                <span className="text-xs font-medium text-surface-500">
                  {recommendation.budgetStatus.withinBudget ? 'Under Budget' : 'Over Budget'}
                </span>
                <span className={`text-sm font-bold ${recommendation.budgetStatus.withinBudget ? 'text-success-600' : 'text-danger-600'}`}>
                  {recommendation.budgetStatus.withinBudget ? '−' : '+'}₹{Math.abs(recommendation.budgetStatus.difference).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right — Charts */}
        <div className="p-6">
          <h4 className="text-sm font-semibold text-surface-700 mb-4 uppercase tracking-wider">Product Match Analysis</h4>

          {/* Radar Chart */}
          <div className="h-56 mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, 100]}
                  tick={{ fontSize: 9, fill: '#94a3b8' }}
                />
                <Radar
                  name="Match"
                  dataKey="score"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.2}
                  strokeWidth={2}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Bar Chart */}
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} layout="vertical" margin={{ left: 0, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value: number) => [`${value}%`, 'Score']}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: '12px' }}
                />
                <Bar dataKey="score" radius={[0, 6, 6, 0]} barSize={16}>
                  {barData.map((entry, index) => (
                    <Cell key={index} fill={getBarColor(entry.score)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
