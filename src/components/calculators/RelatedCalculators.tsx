import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export interface RelatedTool {
  to:    string;
  icon:  string;
  label: string;
  desc:  string;
}

export const ALL_TOOLS: RelatedTool[] = [
  { to: '/tool/shopify-profit-calculator', icon: '🛍️', label: 'Shopify Profit',  desc: 'Net profit after all Shopify fees' },
  { to: '/tool/discount-calculator',       icon: '🏷️', label: 'Discount',        desc: 'Stacked discounts & savings' },
  { to: '/tool/profit-margin-calculator',  icon: '📊', label: 'Profit Margin',   desc: 'Gross margin, markup & more' },
  { to: '/tool/break-even-calculator',     icon: '⚖️', label: 'Break-Even',      desc: 'Break-even units & timeline' },
  { to: '/tool/amazon-fba-calculator',     icon: '📦', label: 'Amazon FBA',      desc: 'FBA fees & net profit' },
  { to: '/tool/gst-calculator',            icon: '🧾', label: 'GST Calculator',  desc: 'India, AU, NZ, SG GST' },
  { to: '/tool/vat-calculator',            icon: '🌍', label: 'VAT Calculator',  desc: 'UK, EU & global VAT' },
  { to: '/tool/pricing-calculator',        icon: '💡', label: 'Pricing',         desc: 'Optimal pricing strategy' },
];

interface RelatedCalculatorsProps {
  exclude?: string;
  limit?: number;
}

export function RelatedCalculators({ exclude, limit = 4 }: RelatedCalculatorsProps) {
  const tools = ALL_TOOLS
    .filter(t => t.to !== exclude)
    .slice(0, limit);

  return (
    <section className="mt-16 pt-8 border-t border-slate-700/60">
      <h2 className="text-xl font-bold text-white mb-6">Related Calculators</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tools.map(tool => (
          <Link
            key={tool.to}
            to={tool.to}
            className="group flex items-start gap-3 p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60
              hover:border-brand-500/50 hover:bg-slate-800 transition-all"
          >
            <span className="text-2xl">{tool.icon}</span>
            <div className="min-w-0">
              <p className="font-semibold text-white text-sm group-hover:text-brand-300 transition-colors">
                {tool.label}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{tool.desc}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-400 shrink-0 mt-0.5 transition-colors ml-auto" />
          </Link>
        ))}
      </div>
    </section>
  );
}
