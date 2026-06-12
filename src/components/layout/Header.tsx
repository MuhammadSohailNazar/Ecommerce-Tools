import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, Calculator, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useCalculatorStore } from '@/store/calculatorStore';
import { CURRENCIES } from '@/lib/currency';
import type { Currency } from '@/types/calculator';

const NAV_LINKS = [
  { to: '/tools/ecommerce-tools', label: 'All Tools' },
  { to: '/tool/shopify-profit-calculator', label: 'Shopify' },
  { to: '/tool/amazon-fba-calculator',     label: 'Amazon FBA' },
  { to: '/tool/profit-margin-calculator',  label: 'Profit Margin' },
  { to: '/tool/vat-calculator',            label: 'VAT / GST' },
];

export function Header() {
  const { currency, setCurrency, darkMode, toggleDarkMode } = useCalculatorStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 backdrop-blur-xl bg-slate-900/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center">
              <Calculator className="w-4 h-4 text-white" />
            </div>
            <span className="font-black text-white text-base tracking-tight">
              Ecom<span className="text-brand-400">Tools</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? 'bg-brand-600/20 text-brand-300'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Controls */}
          <div className="flex items-center gap-2">
            {/* Currency */}
            <select
              value={currency}
              onChange={e => setCurrency(e.target.value as Currency)}
              className="hidden sm:block bg-slate-800 border border-slate-700 text-white text-xs font-semibold px-2 py-1.5 rounded-lg focus:outline-none focus:border-brand-500 cursor-pointer"
            >
              {Object.values(CURRENCIES).map(c => (
                <option key={c.code} value={c.code}>{c.symbol} {c.code}</option>
              ))}
            </select>

            {/* Dark mode */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Mobile menu */}
            <button
              onClick={() => setMobileOpen(o => !o)}
              className="md:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 py-3 flex flex-col gap-1 animate-fade-in">
            {NAV_LINKS.map(link => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
