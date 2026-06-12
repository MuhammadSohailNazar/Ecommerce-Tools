import { Link } from 'react-router-dom';
import { Calculator } from 'lucide-react';

const LINKS = [
  { label: 'Shopify Profit',   to: '/tool/shopify-profit-calculator' },
  { label: 'Amazon FBA',       to: '/tool/amazon-fba-calculator' },
  { label: 'Profit Margin',    to: '/tool/profit-margin-calculator' },
  { label: 'Break-Even',       to: '/tool/break-even-calculator' },
  { label: 'Discount',         to: '/tool/discount-calculator' },
  { label: 'GST Calculator',   to: '/tool/gst-calculator' },
  { label: 'VAT Calculator',   to: '/tool/vat-calculator' },
  { label: 'Pricing',          to: '/tool/pricing-calculator' },
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-slate-900/50 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-brand flex items-center justify-center">
                <Calculator className="w-4 h-4 text-white" />
              </div>
              <span className="font-black text-white">EcomTools</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Free ecommerce calculator tools for Shopify sellers, Amazon FBA, dropshippers, and DTC brands.
              Calculate profit, margins, break-even, taxes and more.
            </p>
          </div>

          {/* Tools */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-4">Calculators</h3>
            <ul className="space-y-2">
              {LINKS.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-slate-400 hover:text-brand-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wide mb-4">About</h3>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              All calculations are performed locally in your browser. Your data never leaves your device.
            </p>
            <Link
              to="/tools/ecommerce-tools"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-400 hover:text-brand-300 transition-colors"
            >
              View All Tools →
            </Link>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} EcomTools. All calculations are estimates for planning purposes only.
          </p>
          <p className="text-xs text-slate-500">
            Built for Shopify · Amazon · Dropshipping · DTC
          </p>
        </div>
      </div>
    </footer>
  );
}
