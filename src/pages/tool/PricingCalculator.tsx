import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcPricing } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { pricingSchema, type PricingSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: PricingSchema = {
  cost: 25, targetMargin: 40, competitorPrice: 75, demandElasticity: 1.2,
  overhead: 5, minMargin: 20,
};

const FAQS: FAQ[] = [
  { q: 'What pricing strategy should I use for ecommerce?', a: 'The most common approaches are: Cost-plus (markup from cost), Competitive (match or undercut rivals), Value-based (price what customers will pay), and Psychological ($9.99 vs $10). Most successful ecommerce businesses combine cost-plus as a floor with competitive analysis as a ceiling.' },
  { q: 'How do I calculate the right price for maximum profit?', a: 'Use target margin pricing: Price = Cost ÷ (1 − Target Margin %). For example, $25 cost with a 40% margin target = $25 ÷ 0.6 = $41.67. Then validate against competitor prices and customer willingness to pay.' },
  { q: 'What is price elasticity and why does it matter?', a: 'Price elasticity measures how demand changes with price. An elasticity of 1.2 means a 10% price increase reduces demand by 12%. High elasticity = price-sensitive market. Low elasticity = customers care about quality/brand over price.' },
  { q: 'What is psychological pricing?', a: 'Psychological pricing uses prices like $9.99 instead of $10, creating a perception of significantly lower cost. The calculator applies ceiling-minus-1-cent pricing ($41.67 → $41.99) as the recommended price.' },
  { q: 'How do I price against cheaper competitors?', a: 'You have three options: (1) Compete on price — requires lower costs or lower margins, (2) Compete on value — justify a higher price with better quality, service, or branding, (3) Target a different segment — premium or budget positioning.' },
];

export default function PricingCalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<PricingSchema>({
    resolver: zodResolver(pricingSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcPricing(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Pricing Calculator — Find the Optimal Price for Maximum Profit (Free)',
      description: 'Free pricing calculator for ecommerce. Calculate optimal price using cost-plus, competitive and value-based pricing strategies. Includes price scenario comparison.',
      canonical: '/tool/pricing-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Pricing Calculator', url: '/tool/pricing-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Pricing Calculator', '/tool/pricing-calculator',
      'Calculate optimal product pricing using cost-plus, competitive and value-based strategies.'), 'app-jsonld');
    track('calculator_open', { tool: 'pricing' });
  }, []);

  const exportData = result ? {
    title: 'Pricing Calculator', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Cost',               value: fmt(values.cost) },
      { label: 'Target Margin',      value: formatPct(values.targetMargin) },
      { label: 'Competitor Price',   value: fmt(values.competitorPrice) },
      { label: 'Overhead / Unit',    value: fmt(values.overhead) },
      { label: 'Min Margin',         value: formatPct(values.minMargin) },
    ],
    outputs: [
      { label: 'Recommended Price',  value: fmt(result.recommendedPrice), highlight: true },
      { label: 'Target Margin Price', value: fmt(result.costPlusPrice) },
      { label: 'Profit at Rec Price', value: fmt(result.profitAtRecommended) },
      { label: 'Margin at Rec Price', value: formatPct(result.marginAtRecommended) },
      { label: 'Min Viable Price',    value: fmt(result.minViablePrice) },
    ],
    formula: 'Cost-Plus Price = (Cost + Overhead) ÷ (1 − Target Margin%)',
  } : { title: 'Pricing Calculator', inputs: [], outputs: [], timestamp: '' };

  const f = (name: keyof PricingSchema, label: string, prefix?: string, suffix?: string, hint?: string) => (
    <Input label={label} type="number" step="0.01" min="0" prefix={prefix} suffix={suffix} hint={hint}
      error={errors[name]?.message} {...register(name, { valueAsNumber: true })} />
  );

  const scenarioColors = ['#ef4444', '#f97316', '#6d5dfc', '#22c55e', '#3b82f6'];

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'Pricing Calculator' }]}
      icon="💰" title="Pricing Calculator"
      subtitle="Find the optimal price for your product using cost-plus, competitive, and value-based strategies. Compare multiple price scenarios with profit analysis."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Product & Market Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {f('cost',              'Product Cost',         '$', undefined, 'COGS per unit')}
            {f('overhead',          'Overhead / Unit',      '$', undefined, 'Fixed costs allocated per unit')}
            {f('targetMargin',      'Target Profit Margin', undefined, '%')}
            {f('minMargin',         'Minimum Margin',       undefined, '%', 'Price floor')}
            {f('competitorPrice',   'Competitor Price',     '$', undefined, 'Main competitor\'s price')}
            {f('demandElasticity',  'Price Elasticity',     undefined, undefined, '1.0 = neutral, >1 = price sensitive')}
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="pricing" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Recommended Price" value={fmt(result.recommendedPrice)} highlight />
              <ResultCard label="Margin"            value={formatPct(result.marginAtRecommended)} trend={result.marginAtRecommended >= values.targetMargin ? 'up' : 'neutral'} />
              <ResultCard label="Profit / Unit"     value={fmt(result.profitAtRecommended)} />
              <ResultCard label="Min Viable Price"  value={fmt(result.minViablePrice)} />
            </div>

            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Strategy Comparison</h3>
              <div className="space-y-2">
                {[
                  ['Cost-Plus',    result.costPlusPrice,    'bg-brand-500/20 text-brand-300'],
                  ['Competitive',  result.competitivePrice, 'bg-accent-500/20 text-accent-300'],
                  ['Recommended',  result.recommendedPrice, 'bg-success-500/20 text-success-300'],
                ].map(([label, price, cls]) => (
                  <div key={label as string} className={`flex justify-between items-center rounded-xl px-3 py-2 ${cls as string}`}>
                    <span className="text-sm font-semibold">{label as string}</span>
                    <span className="font-black">{fmt(price as number)}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide">Price Scenarios</h3>
                <Badge variant="info" size="sm">Profit per unit</Badge>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={result.priceScenarios} margin={{ left: -15 }}>
                  <XAxis dataKey="label" tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => [fmt(v), 'Profit']} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <ReferenceLine y={0} stroke="#475569" />
                  <Bar dataKey="profit" radius={[4, 4, 0, 0]}>
                    {result.priceScenarios.map((e, i) => (
                      <Cell key={i} fill={e.profit < 0 ? '#ef4444' : scenarioColors[Math.min(i, scenarioColors.length - 1)]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        ) : (
          <Card className="p-6 flex items-center justify-center min-h-[200px]">
            <p className="text-slate-500 text-sm">Fill in the form to see results</p>
          </Card>
        )}
      </div>

      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Cost-Plus Pricing', icon: '📐', desc: 'Start with total cost (COGS + overhead) and add your target margin. Simple and ensures profitability, but ignores market pricing signals.' },
          { title: 'Competitive Pricing', icon: '⚔️', desc: 'Price relative to competitors. Typically at, slightly above, or slightly below the market rate depending on your differentiation strategy.' },
          { title: 'Value-Based Pricing', icon: '💎', desc: 'Price based on perceived value to the customer, not costs. Premium brands charge what customers are willing to pay, often far above cost.' },
        ].map(({ title, icon, desc }) => (
          <Card key={title} className="p-5">
            <span className="text-2xl mb-3 block">{icon}</span>
            <h3 className="font-bold text-white mb-2">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
          </Card>
        ))}
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/pricing-calculator" />
    </CalculatorLayout>
  );
}
