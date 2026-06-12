import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcAmazonFBA } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { amazonFBASchema, type AmazonFBASchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: AmazonFBASchema = {
  productPrice: 29.99, productCost:  8,
  referralFeePct: 15,  fbaFee:       3.5,
  storageFee:   0.5,   shippingCost: 2,
  advertisingCost: 2,  returnRate:   3,
  unitsSold:    200,
};

const FAQS: FAQ[] = [
  { q: 'How are Amazon FBA fees calculated?', a: 'Amazon FBA fees include a referral fee (8–15% of sale price depending on category), an FBA fulfillment fee (based on product size/weight), and monthly storage fees. This calculator lets you input each fee type separately for accurate results.' },
  { q: 'What is a good profit margin for Amazon FBA?', a: 'Most successful Amazon FBA sellers target 20–30% net margin after all fees. Margins below 15% are difficult to scale, as Amazon PPC costs and return rates can quickly erode profits.' },
  { q: 'How do I reduce Amazon FBA fees?', a: 'Reduce FBA fees by: (1) Optimizing product dimensions to fit smaller tier brackets, (2) Reducing inventory age to lower storage fees, (3) Negotiating supplier costs, (4) Improving your PPC efficiency to lower ACoS.' },
  { q: 'Does this calculator include Amazon PPC costs?', a: 'Yes — enter your advertising cost per unit (total ad spend ÷ units sold) to include PPC in your profit calculation. This gives you a more realistic view of profitability.' },
  { q: 'How does the return rate affect Amazon profit?', a: 'A 5% return rate can reduce your net profit by 10–20% because you lose the sale revenue but still incur FBA fulfillment and referral fees on the return. Returns on Amazon average 5–10% depending on category.' },
];

export default function AmazonFBACalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<AmazonFBASchema>({
    resolver: zodResolver(amazonFBASchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcAmazonFBA(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Amazon FBA Calculator — Calculate FBA Fees & Net Profit (Free 2025)',
      description: 'Free Amazon FBA profit calculator. Calculate referral fees, FBA fulfillment fees, storage fees, advertising costs and net profit. Accurate 2025 FBA fee estimates.',
      canonical: '/tool/amazon-fba-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Amazon FBA Calculator', url: '/tool/amazon-fba-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Amazon FBA Calculator', '/tool/amazon-fba-calculator',
      'Calculate Amazon FBA fees, referral fees, storage costs and net profit margin.'), 'app-jsonld');
    track('calculator_open', { tool: 'amazon-fba' });
  }, []);

  const f = (name: keyof AmazonFBASchema, label: string, prefix?: string, suffix?: string, hint?: string) => (
    <Input label={label} type="number" step="0.01" min="0" prefix={prefix} suffix={suffix} hint={hint}
      error={errors[name]?.message} {...register(name, { valueAsNumber: true })} />
  );

  const exportData = result ? {
    title: 'Amazon FBA Calculator', timestamp: new Date().toLocaleString(),
    inputs:  [
      { label: 'Product Price',  value: fmt(values.productPrice) },
      { label: 'Product Cost',   value: fmt(values.productCost) },
      { label: 'Referral Fee',   value: `${values.referralFeePct}%` },
      { label: 'FBA Fee',        value: fmt(values.fbaFee) },
      { label: 'Storage Fee',    value: fmt(values.storageFee) },
      { label: 'Shipping Cost',  value: fmt(values.shippingCost) },
      { label: 'Advertising',    value: fmt(values.advertisingCost) },
      { label: 'Return Rate',    value: `${values.returnRate}%` },
      { label: 'Units Sold',     value: `${values.unitsSold}` },
    ],
    outputs: [
      { label: 'Net Profit',     value: fmt(result.netProfit), highlight: true },
      { label: 'Profit Margin',  value: formatPct(result.profitMargin), highlight: true },
      { label: 'Revenue',        value: fmt(result.revenue) },
      { label: 'Amazon Fees',    value: fmt(result.totalAmazonFees) },
      { label: 'ROI',            value: formatPct(result.roi) },
      { label: 'Monthly Profit', value: fmt(result.monthlyProfit) },
      { label: 'Annual Profit',  value: fmt(result.annualProfit) },
    ],
    formula: 'Net Profit = (Product Price − Referral Fee − FBA Fee − Storage − Shipping − Ads − Product Cost) × Units × (1 − Return Rate)',
  } : { title: 'Amazon FBA Calculator', inputs: [], outputs: [], timestamp: '' };

  return (
    <CalculatorLayout
      breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' }, { label: 'Amazon FBA Calculator' }]}
      icon="📦" title="Amazon FBA Calculator"
      subtitle="Calculate your true Amazon FBA profit after referral fees, fulfillment fees, storage, advertising and returns. Get monthly and annual projections."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Enter FBA Details</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {f('productPrice',    'Product Price',    '$')}
            {f('productCost',     'Product Cost',     '$', undefined, 'Your COGS')}
            {f('referralFeePct',  'Referral Fee',     undefined, '%', 'Typically 8–15%')}
            {f('fbaFee',          'FBA Fee',          '$', undefined, 'Per unit fulfillment')}
            {f('storageFee',      'Storage Fee',      '$', undefined, 'Per unit / month')}
            {f('shippingCost',    'Inbound Shipping', '$', undefined, 'Per unit to FBA')}
            {f('advertisingCost', 'Ad Cost / Unit',   '$', undefined, 'Total PPC ÷ units')}
            {f('returnRate',      'Return Rate',      undefined, '%')}
            <div className="sm:col-span-2">{f('unitsSold', 'Units Sold (Monthly)')}</div>
          </div>
          {result && <div className="mt-6 pt-6 border-t border-slate-700"><ExportButtons data={exportData} toolName="amazon-fba" /></div>}
        </Card>

        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Net Profit" value={fmt(result.netProfit)} subValue={`${formatPct(result.profitMargin)} margin`} trend={result.netProfit >= 0 ? 'up' : 'down'} highlight />
              <ResultCard label="ROI" value={formatPct(result.roi)} trend={result.roi >= 0 ? 'up' : 'down'} />
              <ResultCard label="Revenue" value={fmt(result.revenue)} />
              <ResultCard label="Amazon Fees" value={fmt(result.totalAmazonFees)} trend="down" />
            </div>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Projections</h3>
              <div className="grid grid-cols-2 gap-3">
                <div><p className="text-xs text-slate-500">Monthly</p><p className="font-black text-white text-xl">{fmt(result.monthlyProfit)}</p></div>
                <div><p className="text-xs text-slate-500">Annual</p><p className="font-black text-white text-xl">{fmt(result.annualProfit)}</p></div>
              </div>
            </Card>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Fee Breakdown</h3>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={result.totalFeeBreakdown} cx="50%" cy="50%" outerRadius={80} dataKey="value" nameKey="name" paddingAngle={2}>
                    {result.totalFeeBreakdown.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Profit Waterfall</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={result.profitWaterfall} margin={{ left: -20 }}>
                  <XAxis dataKey="name" tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip formatter={(v: number) => fmt(Math.abs(v))} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {result.profitWaterfall.map((e, i) => <Cell key={i} fill={e.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        ) : (
          <Card className="p-6 flex items-center justify-center min-h-[300px]">
            <p className="text-slate-500 text-sm">Fill in the form to see results</p>
          </Card>
        )}
      </div>

      <section className="mt-16 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">How Amazon FBA Fees Work</h2>
          <div className="space-y-3">
            {[
              ['Referral Fee', 'Amazon charges 8–15% of sale price depending on category. Electronics often have lower rates; clothing and accessories typically hit the 15% cap.'],
              ['FBA Fee', 'The fulfillment fee is based on product tier (size and weight). A standard-size item under 1 lb typically costs $3.22–$4.50 per unit in 2025.'],
              ['Storage Fee', 'Monthly storage fees are $0.78/cubic foot (Jan–Sep) and $2.40/cubic foot (Oct–Dec). Long-term storage adds another layer of cost after 365 days.'],
            ].map(([title, body]) => (
              <Card key={title} className="p-4">
                <p className="font-bold text-brand-300 text-sm mb-1">{title}</p>
                <p className="text-slate-400 text-sm">{body}</p>
              </Card>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">FBA Profit Optimization Tips</h2>
          <ul className="space-y-2">
            {[
              'Target products where COGS is less than 25% of sale price',
              'Aim for FBA fees under 30% of total revenue',
              'Keep ACoS (advertising cost of sales) below 25%',
              'Avoid slow-moving inventory to minimize storage fees',
              'Use multi-packs to reduce per-unit FBA fee impact',
              'Maintain IPI score above 400 to avoid storage limits',
            ].map((tip, i) => (
              <li key={i} className="flex gap-2 text-sm text-slate-400">
                <span className="text-success-400 shrink-0">✓</span>{tip}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/amazon-fba-calculator" />
    </CalculatorLayout>
  );
}
