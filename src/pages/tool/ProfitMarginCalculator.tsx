import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcProfitMargin } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { profitMarginSchema, type ProfitMarginSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: ProfitMarginSchema = {
  revenue: 10000, cogs: 4000, operatingExpenses: 2000, otherExpenses: 500,
};

const FAQS: FAQ[] = [
  { q: 'What is the difference between gross and net profit margin?', a: 'Gross profit margin = (Revenue − COGS) ÷ Revenue × 100. It shows profitability before operating expenses. Net profit margin subtracts all expenses (operating, interest, taxes) and shows overall business profitability.' },
  { q: 'What is a good profit margin for ecommerce?', a: 'For ecommerce, gross margins of 40–60% are healthy. Net margins of 10–20% are good. Margins vary by category: fashion (50–80% gross), electronics (5–15% gross), supplements (60–80% gross).' },
  { q: 'How do I improve my profit margin?', a: 'Improve margins by: reducing COGS through supplier negotiation or volume buying, increasing average order value, reducing return rates, automating repetitive tasks to cut labor costs, and focusing marketing on high-margin products.' },
  { q: 'What is markup vs margin?', a: 'Markup is calculated from cost: Markup % = (Selling Price − Cost) ÷ Cost × 100. Margin is from revenue: Margin % = (Selling Price − Cost) ÷ Selling Price × 100. A 50% markup equals a 33.3% margin.' },
  { q: 'How does EBITDA differ from operating profit?', a: 'EBITDA = Operating Profit + Depreciation + Amortization. It\'s used to evaluate operational profitability without accounting for financing decisions or non-cash charges, making cross-company comparisons easier.' },
];

export default function ProfitMarginCalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<ProfitMarginSchema>({
    resolver: zodResolver(profitMarginSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcProfitMargin(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Profit Margin Calculator — Gross, Operating & Net Margin (Free)',
      description: 'Free profit margin calculator. Calculate gross margin, operating margin, and net profit margin with expense breakdown. Ideal for ecommerce, retail and SaaS businesses.',
      canonical: '/tool/profit-margin-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Profit Margin Calculator', url: '/tool/profit-margin-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Profit Margin Calculator', '/tool/profit-margin-calculator',
      'Calculate gross, operating and net profit margins with full expense breakdown.'), 'app-jsonld');
    track('calculator_open', { tool: 'profit-margin' });
  }, []);

  const exportData = result ? {
    title: 'Profit Margin Calculator', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Revenue',             value: fmt(values.revenue) },
      { label: 'COGS',                value: fmt(values.cogs) },
      { label: 'Operating Expenses',  value: fmt(values.operatingExpenses) },
      { label: 'Other Expenses',      value: fmt(values.otherExpenses) },
    ],
    outputs: [
      { label: 'Gross Profit',        value: fmt(result.grossProfit), highlight: true },
      { label: 'Gross Margin',        value: formatPct(result.grossMargin), highlight: true },
      { label: 'Operating Profit',    value: fmt(result.operatingProfit) },
      { label: 'Operating Margin',    value: formatPct(result.operatingMargin) },
      { label: 'Net Profit',          value: fmt(result.netProfit) },
      { label: 'Net Margin',          value: formatPct(result.netMargin) },
    ],
    formula: 'Gross Margin = (Revenue − COGS) ÷ Revenue × 100\nNet Margin = Net Profit ÷ Revenue × 100',
  } : { title: 'Profit Margin Calculator', inputs: [], outputs: [], timestamp: '' };

  const f = (name: keyof ProfitMarginSchema, label: string, prefix?: string, hint?: string) => (
    <Input label={label} type="number" step="0.01" min="0" prefix={prefix} hint={hint}
      error={errors[name]?.message} {...register(name, { valueAsNumber: true })} />
  );

  const pieData = result ? [
    { name: 'COGS',               value: values.cogs,               color: '#ef4444' },
    { name: 'Operating Expenses', value: values.operatingExpenses,  color: '#f97316' },
    { name: 'Other Expenses',     value: values.otherExpenses,      color: '#eab308' },
    { name: 'Net Profit',         value: Math.max(0, result.netProfit), color: '#22c55e' },
  ].filter(d => d.value > 0) : [];

  const marginRating = (m: number) =>
    m >= 30 ? { label: 'Excellent', cls: 'text-success-400' } :
    m >= 20 ? { label: 'Good',      cls: 'text-brand-300' } :
    m >= 10 ? { label: 'Fair',      cls: 'text-accent-400' } :
              { label: 'Low',       cls: 'text-danger-400' };

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'Profit Margin Calculator' }]}
      icon="📊" title="Profit Margin Calculator"
      subtitle="Calculate gross profit margin, operating margin, and net profit margin. Understand which expenses are hurting your profitability most."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Enter Your Financials</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {f('revenue',            'Revenue (Sales)',         '$')}
            {f('cogs',               'COGS',                   '$', 'Cost of Goods Sold')}
            {f('operatingExpenses',  'Operating Expenses',     '$', 'Rent, salaries, marketing')}
            {f('otherExpenses',      'Other Expenses',         '$', 'Interest, depreciation, misc')}
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="profit-margin" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Gross Margin"   value={formatPct(result.grossMargin)}     subValue={`${marginRating(result.grossMargin).label}`} highlight />
              <ResultCard label="Net Margin"     value={formatPct(result.netMargin)}       subValue={`${marginRating(result.netMargin).label}`} highlight />
              <ResultCard label="Gross Profit"   value={fmt(result.grossProfit)} />
              <ResultCard label="Operating Margin" value={formatPct(result.operatingMargin)} />
            </div>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Profit Cascade</h3>
              <div className="space-y-2 text-sm">
                {[
                  ['Revenue',           fmt(values.revenue),           'text-white'],
                  ['− COGS',            `(${fmt(values.cogs)})`,       'text-danger-400'],
                  ['= Gross Profit',    fmt(result.grossProfit),       'text-success-400'],
                  ['− Operating Exp',   `(${fmt(values.operatingExpenses)})`, 'text-danger-400'],
                  ['= Operating Profit', fmt(result.operatingProfit),  'text-success-400'],
                  ['− Other Exp',       `(${fmt(values.otherExpenses)})`, 'text-danger-400'],
                  ['= Net Profit',      fmt(result.netProfit),         result.netProfit >= 0 ? 'text-brand-300 font-black' : 'text-danger-400 font-black'],
                ].map(([label, value, cls]) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-400">{label}</span>
                    <span className={cls}>{value}</span>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Revenue Breakdown</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" paddingAngle={2}>
                    {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                </PieChart>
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
          { title: 'Gross Margin', desc: 'Measures production/sourcing efficiency. A low gross margin means your product cost is eating your revenue before any operating expenses.' },
          { title: 'Operating Margin', desc: 'Shows how efficiently you run your business. Includes all operational costs but excludes financing and unusual items.' },
          { title: 'Net Margin', desc: 'The bottom line — what remains after every cost is paid. This is the truest measure of overall business profitability.' },
        ].map(({ title, desc }) => (
          <Card key={title} className="p-5">
            <h3 className="font-bold text-brand-300 mb-2">{title}</h3>
            <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
          </Card>
        ))}
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/profit-margin-calculator" />
    </CalculatorLayout>
  );
}
