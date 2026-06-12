import { forwardRef, type InputHTMLAttributes } from 'react';
import { cn } from './cn';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?:  string;
  error?: string;
  prefix?: string;
  suffix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, prefix, suffix, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, '-');
    return (
      <div className="flex flex-col gap-1">
        {label && (
          <label htmlFor={inputId} className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          {prefix && (
            <span className="absolute left-3 text-sm text-slate-400 font-medium pointer-events-none select-none">
              {prefix}
            </span>
          )}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'w-full bg-slate-800 border border-slate-700 rounded-xl',
              'text-white placeholder-slate-500 text-sm font-medium',
              'px-3 py-2.5 focus:outline-none focus:border-brand-500',
              'focus:ring-2 focus:ring-brand-500/20 transition-colors',
              error && 'border-danger-500 focus:border-danger-500 focus:ring-danger-500/20',
              prefix && 'pl-7',
              suffix && 'pr-10',
              className
            )}
            {...props}
          />
          {suffix && (
            <span className="absolute right-3 text-sm text-slate-400 font-medium pointer-events-none select-none">
              {suffix}
            </span>
          )}
        </div>
        {hint  && !error && <p className="text-xs text-slate-500">{hint}</p>}
        {error && <p className="text-xs text-danger-400">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
