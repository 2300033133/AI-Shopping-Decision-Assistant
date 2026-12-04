// ============================================================
// ShopWise AI — Match Score (Animated Circular Gauge)
// ============================================================
import { useEffect, useState } from 'react';

interface MatchScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export default function MatchScore({ score, size = 'md', showLabel = true }: MatchScoreProps) {
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 100);
    return () => clearTimeout(timer);
  }, [score]);

  const dimensions = {
    sm: { width: 48, stroke: 3, fontSize: 'text-xs', labelSize: 'text-[8px]' },
    md: { width: 64, stroke: 4, fontSize: 'text-sm', labelSize: 'text-[9px]' },
    lg: { width: 88, stroke: 5, fontSize: 'text-xl', labelSize: 'text-xs' },
  };

  const { width, stroke, fontSize, labelSize } = dimensions[size];
  const radius = (width - stroke * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - animatedScore) / 100) * circumference;

  const getColor = (s: number) => {
    if (s >= 90) return { stroke: '#22c55e', bg: 'from-success-500/20 to-success-400/10', text: 'text-success-600' };
    if (s >= 75) return { stroke: '#6366f1', bg: 'from-primary-500/20 to-primary-400/10', text: 'text-primary-600' };
    if (s >= 60) return { stroke: '#f59e0b', bg: 'from-warning-500/20 to-warning-400/10', text: 'text-warning-600' };
    return { stroke: '#ef4444', bg: 'from-danger-500/20 to-danger-400/10', text: 'text-danger-600' };
  };

  const color = getColor(score);

  return (
    <div className="relative inline-flex flex-col items-center">
      <svg width={width} height={width} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={stroke}
          className="text-surface-100"
        />
        {/* Progress circle */}
        <circle
          cx={width / 2}
          cy={width / 2}
          r={radius}
          fill="none"
          stroke={color.stroke}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          className="transition-all duration-1000 ease-out"
          style={{ filter: `drop-shadow(0 0 6px ${color.stroke}40)` }}
        />
      </svg>
      {/* Center text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-bold ${fontSize} ${color.text}`}>
          {animatedScore}%
        </span>
        {showLabel && size !== 'sm' && (
          <span className={`${labelSize} text-surface-400 font-medium`}>Match</span>
        )}
      </div>
    </div>
  );
}
