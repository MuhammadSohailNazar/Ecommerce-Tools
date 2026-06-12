import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, BarChart3, ShoppingBag, Calculator, Globe, Percent } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd } from '@/lib/seo';
import { track } from '@/lib/analytics';

const TOOLS = [
  {
    href:     '/tool/shopify-profit-calculator',
    icon:     '🛍️',
    title:    'Shopify Profit Calculator',
    desc:     'Calculate net profit after all Shopify fees, shipping, marketing, and refunds.',
    tags:     ['Shopify', 'Profit'],
    category: 'Profit',
  },
  {
    href:     '/tool/discount-calculator',
    icon:     '🏷️',
    title:    'Discount Calculator',
    desc:     'Calculate sale prices, percentage savings, and stacked discounts instantly.',
    tags:     ['Discounts', 'Pricing'],
    category: 'Pricing',
  },
  {
    href:     '/tool/profit-margin-calculator',
    icon:     '📊',
    title:    'Profit Margin Calculator',
    desc:     'Gross, operating, and net profit margin with full expense waterfall.',
    tags:     ['Margins', 'Finance'],
    category: 'Profit',
  },
  {
    href:     '/tool/break-even-calculator',
    icon:     '⚖️',
    title:    'Break-Even Calculator',
    desc:     'Find the exact unit volume required to cover all fixed and variable costs.',
    tags:     ['Planning', 'Break-Even'],
    category: 'Planning',
  },
  {
    href:     '/tool/amazon-fba-calculator',
    icon:     '📦',
    title:    'Amazon FBA Calculator',
    desc:     'Calculate referral fees, FBA fees, storage costs, and net profit for Amazon sellers.',
    tags:     ['Amazon', 'FBA'],
    category: 'Profit',
  },
  {
    href:     '/tool/gst-calculator',
    icon:     '🇮🇳',
    title:    'GST Calculator India',
    desc:     'CGST, SGST, and IGST for all Indian tax slabs — inclusive and exclusive modes.',
    tags:     ['GST', 'India', 'Tax'],
    category: 'Tax',
  },
  {
    href:     '/tool/vat-calculator',
    icon:     '🇪🇺',
    title:    'VAT Calculator',
    desc:     'EU and UK VAT for 10+ countries with pre-loaded rates and both modes.',
    tags:     ['VAT', 'EU', 'Tax'],
    category: 'Tax',
  },
  {
    href:     '/tool/pricing-calculator',
    icon:     '💰',
    title:    'Pricing Calculator',
    desc:     'Find optimal product price using cost-plus, competitive, and value-based strategies.',
    tags:     ['Pricing', 'Strategy'],
    category: 'Pricing',
  },
];

const STATS = [
  { value: '8',    label: 'Free Tools', icon: <Calculator className="w-5 h-5" /> },
  { value: '100%', label: 'Free Forever', icon: <TrendingUp className="w-5 h-5" /> },
  { value: '0',    label: 'Signup Required', icon: <ShoppingBag className="w-5 h-5" /> },
  { value: '∞',    label: 'Calculations', icon: <BarChart3 className="w-5 h-5" /> },
];

const CATEGORY_ICONS: Record<string, JSX.Element> = {
  Profit:   <TrendingUp className="w-4 h-4" />,
  Pricing:  <Percent className="w-4 h-4" />,
  Tax:      <Globe className="w-4 h-4" />,
  Planning: <BarChart3 className="w-4 h-4" />,
};

export default function EcommerceHub() {
  useEffect(() => {
    setPageSEO({
      title: 'Free Ecommerce Tools — Calculators for Shopify, Amazon & Online Sellers',
      description: 'Free ecommerce calculators for profit margin, break-even, GST, VAT, Amazon FBA, discount and pricing. No signup, no limits, instant results.',
      canonical: '/tools/ecommerce-tools',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Free Ecommerce Tools',
      description: 'Free ecommerce calculators for profit, pricing, tax, and planning.',
      url: 'https://yourdomain.com/tools/ecommerce-tools',
      hasPart: TOOLS.map(t => ({
        '@type': 'SoftwareApplication',
        name: t.title,
        url: `https://yourdomain.com${t.href}`,
        applicationCategory: 'BusinessApplication',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      })),
    }, 'collection-jsonld');
    track('hub_view', { page: 'ecommerce-tools' });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      {/* Hero */}
      <div className="relative text-center mb-16 overflow-hidden rounded-3xl border border-brand-500/20 bg-gradient-to-br from-brand-950/70 via-slate-900/90 to-slate-900/70 px-8 py-16">
        {/* Glow blobs */}
        <div className="pointer-events-none absolute -top-16 left-1/4 w-72 h-72 rounded-full bg-brand-600/20 blur-3xl animate-glow" />
        <div className="pointer-events-none absolute -bottom-12 right-1/4 w-56 h-56 rounded-full bg-accent-500/15 blur-3xl animate-glow" style={{ animationDelay: '1.5s' }} />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-500/15 border border-brand-500/25 text-brand-300 text-sm font-semibold mb-6">
            <span className="animate-pulse-soft w-2 h-2 rounded-full bg-brand-400 inline-block" />
            Free · No Signup · Unlimited
          </div>
          <h1 className="text-4xl sm:text-6xl font-black text-white tracking-tight mb-5 leading-tight">
            Ecommerce{' '}
            <span className="gradient-text">Calculators</span>
          </h1>
          <p className="text-slate-400 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Professional tools for Shopify sellers, Amazon FBA, ecommerce founders, and online retailers. Calculate profit, plan pricing, and handle taxes — all free.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-16">
        {STATS.map(({ value, label, icon }) => (
          <Card key={label} brand className="p-6 text-center">
            <div className="flex justify-center text-brand-400 mb-2">{icon}</div>
            <p className="text-3xl font-black gradient-text mb-1">{value}</p>
            <p className="text-sm text-slate-500">{label}</p>
          </Card>
        ))}
      </div>

      {/* Tools Grid */}
      <section>
        <div className="flex items-center gap-3 mb-8">
          <h2 className="text-2xl font-bold text-white">All Tools</h2>
          <Badge variant="info">{TOOLS.length} tools</Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {TOOLS.map(tool => (
            <Link key={tool.href} to={tool.href} onClick={() => track('hub_tool_click', { tool: tool.title })}>
              <Card className="p-5 h-full flex flex-col hover:border-brand-500/60 transition-all group cursor-pointer" hover>
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{tool.icon}</span>
                  <div className="flex items-center gap-1 text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span className="text-xs font-medium">Open</span>
                    <ArrowRight className="w-3 h-3" />
                  </div>
                </div>
                <h3 className="font-bold text-white mb-2 group-hover:text-brand-300 transition-colors">{tool.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed flex-1">{tool.desc}</p>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {tool.tags.map(tag => (
                    <Badge key={tag} variant="secondary" size="sm">{tag}</Badge>
                  ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* Why Section */}
      <section className="mt-24">
        <h2 className="text-2xl font-bold text-white mb-8">Why Use These Tools?</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '⚡', title: 'Instant Results', desc: 'Every calculation updates as you type. No form submissions, no waiting — live results with charts.' },
            { icon: '📤', title: 'Export Anywhere', desc: 'Download results as CSV or PDF. Share calculations with your team or accountant in one click.' },
            { icon: '🔒', title: 'Completely Private', desc: 'All calculations run in your browser. We never see your business data. No account required.' },
          ].map(({ icon, title, desc }) => (
            <Card key={title} className="p-6">
              <span className="text-3xl mb-4 block">{icon}</span>
              <h3 className="font-bold text-white mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Category Guides */}
      <section className="mt-16">
        <h2 className="text-2xl font-bold text-white mb-8">Tools by Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {(['Profit', 'Pricing', 'Tax', 'Planning'] as const).map(cat => {
            const catTools = TOOLS.filter(t => t.category === cat);
            return (
              <Card key={cat} className="p-5">
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-brand-400">{CATEGORY_ICONS[cat]}</span>
                  <h3 className="font-bold text-white">{cat} Tools</h3>
                  <Badge variant="secondary" size="sm">{catTools.length}</Badge>
                </div>
                <ul className="space-y-2">
                  {catTools.map(t => (
                    <li key={t.href}>
                      <Link to={t.href} className="flex items-center gap-2 text-sm text-slate-400 hover:text-brand-300 transition-colors">
                        <span>{t.icon}</span>
                        <span>{t.title}</span>
                        <ArrowRight className="w-3 h-3 ml-auto opacity-0 hover:opacity-100" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
