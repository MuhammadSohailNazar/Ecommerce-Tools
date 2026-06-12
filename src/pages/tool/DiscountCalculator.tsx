import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcDiscount } from '@/lib/calculations';
import { formatCurrency, formatPct, formatNumber } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { discountSchema, type DiscountSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: DiscountSchema = {
  originalPrice: 100, discountPct: 20, quantity: 1, additionalDiscount: 0,
};

const FAQS: FAQ[] = [
  { q: 'How do I calculate a discount?', a: 'Discount Amount = Original Price × (Discount % ÷ 100). Final Price = Original Price − Discount Amount. For stacked discounts, apply each percentage sequentially, not additively.' },
  { q: 'What is stacked discounting?', a: 'Stacked (sequential) discounts apply one after another. A 20% then 10% discount gives 28% total savings, not 30%. Each discount applies to the already-reduced price.' },
  { q: 'How do I calculate percentage savings?', a: 'Percentage Savings = (Discount Amount ÷ Original Price) × 100. For stacked discounts, the effective discount % = 100 − ((100 − d1) × (100 − d2) / 100).' },
  { q: 'How do retailers use discount pricing?', a: 'Retailers use anchored pricing (showing a crossed-out original price), bundle discounts (buy 3 get 20% off), and time-limited offers to create urgency. Understanding effective discounts helps you evaluate true value.' },
  { q: 'Can I calculate bulk discounts?', a: 'Yes — set the Quantity field to your order quantity and the calculator shows total savings across your entire order, plus savings per unit.' },
];

export default function DiscountCalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<DiscountSchema>({
    resolver: zodResolver(discountSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcDiscount(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Discount Calculator — Calculate Discounts, Savings & Final Price (Free)',
      description: 'Free discount calculator. Calculate sale price, discount amount, percentage savings and stacked discounts instantly. Great for shopping, retail pricing and coupon analysis.',
      canonical: '/tool/discount-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' }, { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Discount Calculator', url: '/tool/discount-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Discount Calculator', '/tool/discount-calculator',
      'Calculate discount amount, final price, and percentage savings including stacked discounts.'), 'app-jsonld');
    track('calculator_open', { tool: 'discount' });
  }, []);

  const exportData = result ? {
    title: 'Discount Calculator', timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Original Price',     value: fmt(values.originalPrice) },
      { label: 'Discount',           value: formatPct(values.discountPct) },
      { label: 'Quantity',           value: formatNumber(values.quantity) },
      { label: 'Additional Discount', value: formatPct(values.additionalDiscount ?? 0) },
    ],
    outputs: [
      { label: 'Final Price',         value: fmt(result.finalPrice), highlight: true },
      { label: 'You Save',            value: fmt(result.totalSavings), highlight: true },
      { label: 'Effective Discount',  value: formatPct(result.effectiveDiscountPct) },
      { label: 'Discount Amount',     value: fmt(result.discountAmount) },
      { label: 'Total for Quantity',  value: fmt(result.totalPrice) },
    ],
    formula: 'Final Price = Original × (1 − d1/100) × (1 − d2/100)',
  } : { title: 'Discount Calculator', inputs: [], outputs: [], timestamp: '' };

  const f = (name: keyof DiscountSchema, label: string, prefix?: string, suffix?: string, hint?: string) => (
    <Input label={label} type="number" step="0.01" min="0" prefix={prefix} suffix={suffix} hint={hint}
      error={errors[name]?.message} {...register(name, { valueAsNumber: true })} />
  );

  const chartData = result ? [
    { name: 'Original', value: values.originalPrice, fill: '#475569' },
    { name: 'Discount', value: result.totalSavings,  fill: '#fb923c' },
    { name: 'Final',    value: result.finalPrice,     fill: '#3b6ef5' },
  ] : [];

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'Discount Calculator' }]}
      icon="🏷️" title="Discount Calculator"
      subtitle="Calculate sale prices, percentage savings, and stacked discounts instantly. Supports quantity pricing and additional coupon codes."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Enter Discount Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {f('originalPrice',      'Original Price',       '$')}
            {f('discountPct',        'Discount Percentage',  undefined, '%')}
            {f('quantity',           'Quantity',             undefined, undefined, 'Number of units')}
            {f('additionalDiscount', 'Additional Discount',  undefined, '%', 'Stacked coupon or promo')}
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="discount" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Final Price"        value={fmt(result.finalPrice)}    highlight />
              <ResultCard label="You Save"           value={fmt(result.totalSavings)}  trend="up" highlight />
              <ResultCard label="Effective Discount" value={formatPct(result.effectiveDiscountPct)} />
              <ResultCard label="Total (×qty)"       value={fmt(result.totalPrice)} />
            </div>

            {values.quantity > 1 && (
              <Card className="p-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-2">Bulk Order Summary</h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><p className="text-slate-500">Units</p><p className="font-bold text-white">{formatNumber(values.quantity)}</p></div>
                  <div><p className="text-slate-500">Savings / Unit</p><p className="font-bold text-success-400">{fmt(result.discountAmount)}</p></div>
                  <div><p className="text-slate-500">Total Savings</p><p className="font-bold text-success-400">{fmt(result.totalSavings)}</p></div>
                  <div><p className="text-slate-500">Total Price</p><p className="font-bold text-white">{fmt(result.totalPrice)}</p></div>
                </div>
              </Card>
            )}

            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-4">Price Breakdown</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={chartData} margin={{ left: -10 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {chartData.map((e, i) => <Cell key={i} fill={e.fill} />)}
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

      <section className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Understanding Discounts</h2>
          <p className="text-slate-400 text-sm leading-relaxed">A discount reduces the selling price of a product, making it more attractive to buyers. As a seller, discounts can increase conversion rates and clear old inventory, but must be managed carefully to protect profit margins.</p>
          <p className="text-slate-400 text-sm leading-relaxed mt-3">The critical rule: always calculate discounts against your margin, not just the sale price. A 20% discount on a 25% margin product almost eliminates your profit entirely.</p>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Stacked Discounts Formula</h2>
          <div className="formula-block">
            <p className="text-slate-400">After Discount 1 = Price × (1 − d1/100)</p>
            <p className="text-slate-400">After Discount 2 = Result × (1 − d2/100)</p>
            <p className="gradient-text font-bold">Effective % = 100 − ((100−d1)×(100−d2)/100)</p>
            <p className="text-xs text-slate-500 mt-2">20% + 10% = 28% effective (not 30%)</p>
          </div>
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/discount-calculator" />
    </CalculatorLayout>
  );
}
