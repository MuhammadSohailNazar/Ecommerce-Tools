import { type ReactNode } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/components/ui/cn';

interface ResultCardProps {
  label: string;
  value: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
  highlight?: boolean;
  icon?: ReactNode;
  className?: string;
}

export function ResultCard({ label, value, subValue, trend, highlight, icon, className }: ResultCardProps) {
  const trendIcon = trend === 'up'      ? <TrendingUp   className="w-3.5 h-3.5" />
                  : trend === 'down'    ? <TrendingDown  className="w-3.5 h-3.5" />
                  : trend === 'neutral' ? <Minus         className="w-3.5 h-3.5" />
                  : null;

  const trendColor = trend === 'up'   ? 'text-success-400'
                   : trend === 'down' ? 'text-danger-400'
                   : 'text-slate-400';

  return (
    <div className={cn(
      'rounded-2xl p-4 border transition-all',
      highlight
        ? 'bg-gradient-to-br from-brand-600/20 to-brand-800/10 border-brand-500/40 shadow-brand'
        : 'bg-slate-800/80 border-slate-700/60 hover:border-slate-600/80',
      className
    )}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider leading-tight">
          {label}
        </p>
        {icon && <span className="text-slate-500 shrink-0">{icon}</span>}
      </div>
      <p className={cn(
        'text-2xl font-black mt-2 leading-none tracking-tight',
        highlight ? 'gradient-text' : 'text-white'
      )}>
        {value}
      </p>
      {(subValue || trendIcon) && (
        <div className={cn('flex items-center gap-1 mt-1.5', trendColor)}>
          {trendIcon}
          <span className="text-xs font-medium">{subValue}</span>
        </div>
      )}
    </div>
  );
}
