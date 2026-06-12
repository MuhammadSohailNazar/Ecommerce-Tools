import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcBreakEven } from '@/lib/calculations';
import { formatCurrency, formatPct, formatNumber } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { breakEvenSchema, type BreakEvenSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: BreakEvenSchema = {
  fixedCosts: 5000, variableCostPerUnit: 20, sellingPrice: 49.99, expectedUnitsSold: 300,
};

const FAQS: FAQ[] = [
  { q: 'What is break-even analysis?', a: 'Break-even analysis determines how many units you need to sell to cover all costs (both fixed and variable). At the break-even point, total revenue equals total costs and profit is zero. Sales above this point generate profit.' },
  { q: 'How is break-even calculated?', a: 'Break-Even Units = Fixed Costs ÷ (Selling Price − Variable Cost Per Unit). The denominator is the contribution margin — what each sale contributes toward covering fixed costs.' },
  { q: 'What are fixed vs variable costs?', a: 'Fixed costs stay constant regardless of sales volume (rent, salaries, software subscriptions). Variable costs change with each unit sold (raw materials, packaging, shipping, transaction fees).' },
  { q: 'What is contribution margin?', a: 'Contribution margin = Selling Price − Variable Cost Per Unit. It represents how much each unit sold contributes toward covering fixed costs and generating profit.' },
  { q: 'How do I use break-even for business planning?', a: 'Use break-even analysis to: set minimum sales targets, evaluate pricing changes, assess new product viability, and plan inventory purchases. Always build in a safety margin of 20–30% above break-even.' },
];

export default function BreakEvenCalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<BreakEvenSchema>({
    resolver: zodResolver(breakEvenSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcBreakEven(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Break-Even Calculator — Calculate Break-Even Point for Your Business (Free)',
      description: 'Free break-even calculator. Find break-even units, revenue, and timeline. Includes break-even chart, contribution margin analysis and margin of safety calculation.',
      canonical: '/tool/break-even-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Break-Even Calculator', url: '/tool/break-even-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Break-Even Calculator', '/tool/break-even-calculator',
      'Calculate break-even units, revenue, contribution margin and margin of safety.'), 'app-jsonld');
    track('calculator_open', { tool: 'break-even' });
  }, []);

  const exportData = result ? {
    title: 'Break-Even Calculator', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Fixed Costs',          value: fmt(values.fixedCosts) },
      { label: 'Variable Cost / Unit', value: fmt(values.variableCostPerUnit) },
      { label: 'Selling Price',        value: fmt(values.sellingPrice) },
      { label: 'Expected Units Sold',  value: `${values.expectedUnitsSold ?? 0}` },
    ],
    outputs: [
      { label: 'Break-Even Units',         value: formatNumber(result.breakEvenUnits), highlight: true },
      { label: 'Break-Even Revenue',       value: fmt(result.breakEvenRevenue), highlight: true },
      { label: 'Contribution Margin',      value: fmt(result.contributionMargin) },
      { label: 'Contribution Margin Ratio', value: formatPct(result.contributionMarginRatio * 100) },
      { label: 'Profit at Expected',       value: fmt(result.profitAtExpected) },
      { label: 'Margin of Safety',         value: formatPct(result.marginOfSafety) },
    ],
    formula: 'Break-Even Units = Fixed Costs ÷ (Selling Price − Variable Cost Per Unit)',
  } : { title: 'Break-Even Calculator', inputs: [], outputs: [], timestamp: '' };

  const f = (name: keyof BreakEvenSchema, label: string, prefix?: string, hint?: string) => (
    <Input label={label} type="number" step="0.01" min="0" prefix={prefix} hint={hint}
      error={errors[name]?.message} {...register(name, { valueAsNumber: true })} />
  );

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'Break-Even Calculator' }]}
      icon="⚖️" title="Break-Even Calculator"
      subtitle="Calculate exactly how many units you need to sell to cover your costs. Includes break-even chart, contribution margin, and margin of safety analysis."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Enter Your Cost Structure</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {f('fixedCosts',          'Monthly Fixed Costs',    '$', 'Rent, salaries, subscriptions')}
            {f('variableCostPerUnit', 'Variable Cost / Unit',   '$', 'COGS, shipping, packaging per unit')}
            {f('sellingPrice',        'Selling Price',          '$')}
            {f('expectedUnitsSold',   'Expected Units Sold',    undefined, 'Optional — for profit projection')}
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="break-even" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Break-Even Units" value={formatNumber(result.breakEvenUnits)} highlight />
              <ResultCard label="Break-Even Revenue" value={fmt(result.breakEvenRevenue)} highlight />
              <ResultCard label="Contribution Margin" value={fmt(result.contributionMargin)} subValue="per unit" />
              <ResultCard label="Margin of Safety" value={formatPct(result.marginOfSafety)} trend={result.marginOfSafety >= 20 ? 'up' : 'down'} />
            </div>
            {values.expectedUnitsSold && (
              <Card className="p-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Profit at Expected Volume</h3>
                <p className={`text-2xl font-black ${result.profitAtExpected >= 0 ? 'text-success-400' : 'text-danger-400'}`}>{fmt(result.profitAtExpected)}</p>
                <p className="text-xs text-slate-500 mt-1">at {formatNumber(values.expectedUnitsSold)} units</p>
              </Card>
            )}
          </div>
        ) : (
          <Card className="p-6 flex items-center justify-center min-h-[200px]">
            <p className="text-slate-500 text-sm">Fill in the form to see results</p>
          </Card>
        )}
      </div>

      {/* Break-Even Chart */}
      {result && (
        <Card className="p-6 mt-6">
          <h3 className="font-bold text-white mb-1">Break-Even Chart</h3>
          <p className="text-xs text-slate-500 mb-4">Revenue vs Total Cost — intersection is the break-even point</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={result.chartData} margin={{ left: -10, right: 10, top: 10, bottom: 10 }}>
              <XAxis dataKey="units" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} label={{ value: 'Units Sold', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 12 }} />
              <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
              <Tooltip formatter={(v: number) => formatCurrency(v, 'USD')} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
              <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8' }} />
              {result.breakEvenUnits > 0 && <ReferenceLine x={result.breakEvenUnits} stroke="#f97316" strokeDasharray="4 4" label={{ value: 'BEP', fill: '#f97316', fontSize: 11 }} />}
              <Line type="monotone" dataKey="revenue"   stroke="#22c55e" strokeWidth={2} dot={false} name="Revenue" />
              <Line type="monotone" dataKey="totalCost" stroke="#ef4444" strokeWidth={2} dot={false} name="Total Cost" />
            </LineChart>
          </ResponsiveContainer>
        </Card>
      )}

      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Break-Even Analysis Guide</h2>
          <p className="text-slate-400 text-sm leading-relaxed">Break-even analysis is the foundation of business financial planning. Before launching a product or service, knowing your break-even point tells you the minimum volume required to avoid losses.</p>
          <p className="text-slate-400 text-sm leading-relaxed mt-3">For ecommerce businesses, this is especially important because fixed costs (warehouse, software, salaries) can be substantial while variable costs change with each order.</p>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Formula Explained</h2>
          <div className="formula-block">
            <p className="text-slate-400">Contribution Margin = Selling Price − Variable Cost</p>
            <p className="text-slate-400">Break-Even Units = Fixed Costs ÷ Contribution Margin</p>
            <p className="text-slate-400">Break-Even Revenue = Break-Even Units × Selling Price</p>
            <p className="gradient-text font-bold">Margin of Safety = (Expected − BEP) ÷ Expected × 100</p>
          </div>
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/break-even-calculator" />
    </CalculatorLayout>
  );
}
