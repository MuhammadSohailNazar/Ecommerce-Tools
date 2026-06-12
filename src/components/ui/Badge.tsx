import { type ReactNode } from 'react';
import { cn } from './cn';

type BadgeVariant = 'default' | 'secondary' | 'success' | 'warning' | 'danger' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

export function Badge({ children, variant = 'default', size = 'md', className }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default:   'bg-slate-700 text-slate-200',
    secondary: 'bg-slate-700/60 text-slate-400 border border-slate-600/40',
    success:   'bg-success-500/15 text-success-400 border border-success-500/30',
    warning:   'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30',
    danger:    'bg-danger-500/15 text-danger-400 border border-danger-500/30',
    info:      'bg-brand-500/15 text-brand-300 border border-brand-500/30',
  };
  const sizes: Record<BadgeSize, string> = {
    sm: 'px-1.5 py-0.5 text-[10px]',
    md: 'px-2 py-0.5 text-xs',
  };
  return (
    <span className={cn('inline-flex items-center rounded-full font-semibold', variants[variant], sizes[size], className)}>
      {children}
    </span>
  );
}
