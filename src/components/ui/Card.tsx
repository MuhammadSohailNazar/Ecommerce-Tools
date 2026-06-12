import { type ReactNode } from 'react';
import { cn } from './cn';

interface CardProps {
  children: ReactNode;
  className?: string;
  glass?: boolean;
  hover?: boolean;
  brand?: boolean;
}

export function Card({ children, className, glass, hover, brand }: CardProps) {
  return (
    <div className={cn(
      'rounded-2xl border transition-all',
      brand
        ? 'bg-gradient-card border-brand-500/25 shadow-brand'
        : glass
          ? 'bg-white/[0.04] border-white/[0.08] backdrop-blur-sm'
          : 'bg-slate-800/80 border-slate-700/60',
      hover && 'hover:border-brand-500/50 hover:shadow-brand hover:bg-slate-800 cursor-pointer',
      className
    )}>
      {children}
    </div>
  );
}
