import { type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

interface Breadcrumb { label: string; to?: string }

interface CalculatorLayoutProps {
  breadcrumbs: Breadcrumb[];
  icon: string;
  title: string;
  subtitle: string;
  badge?: string;
  children: ReactNode;
}

export function CalculatorLayout({ breadcrumbs, icon, title, subtitle, badge, children }: CalculatorLayoutProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-10" aria-label="Breadcrumb">
        {breadcrumbs.map((bc, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="w-3 h-3 text-slate-600" />}
            {bc.to
              ? <Link to={bc.to} className="hover:text-brand-400 transition-colors">{bc.label}</Link>
              : <span className="text-slate-300 font-medium">{bc.label}</span>
            }
          </span>
        ))}
      </nav>

      {/* Hero */}
      <header className="relative mb-12 overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-950/60 via-slate-900/80 to-slate-900/60 px-8 py-10">
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -top-12 -left-12 w-56 h-56 rounded-full bg-brand-600/20 blur-3xl animate-glow" />
        <div className="pointer-events-none absolute -bottom-8 right-8 w-40 h-40 rounded-full bg-accent-500/10 blur-3xl animate-glow" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-4xl drop-shadow-lg">{icon}</span>
            {badge && (
              <span className="px-2.5 py-0.5 rounded-full bg-brand-500/20 text-brand-300 text-xs font-bold border border-brand-500/30 uppercase tracking-widest">
                {badge}
              </span>
            )}
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3 leading-tight">
            {title}
          </h1>
          <p className="text-slate-400 text-base sm:text-lg max-w-2xl leading-relaxed">
            {subtitle}
          </p>
        </div>
      </header>

      {children}
    </div>
  );
}
