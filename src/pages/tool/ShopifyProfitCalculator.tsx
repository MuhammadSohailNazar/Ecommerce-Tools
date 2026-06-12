import { useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DollarSign, TrendingUp, ShoppingCart, BarChart3 } from 'lucide-react';
import { CalculatorLayout } from '@/components/calculators/CalculatorLayout';
import { ResultCard } from '@/components/calculators/ResultCard';
import { ExportButtons } from '@/components/calculators/ExportButtons';
import { RelatedCalculators } from '@/components/calculators/RelatedCalculators';
import { FAQSection, type FAQ } from '@/components/calculators/FAQSection';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { useCalculatorStore } from '@/store/calculatorStore';
import { calcShopifyProfit } from '@/lib/calculations';
import { formatCurrency, formatPct } from '@/lib/currency';
import { setPageSEO, injectJsonLd, buildBreadcrumbJsonLd, buildFAQJsonLd, buildCalculatorJsonLd } from '@/lib/seo';
import { shopifyProfitSchema, type ShopifyProfitSchema } from '@/lib/validation/schemas';
import { track } from '@/lib/analytics';

const DEFAULTS: ShopifyProfitSchema = {
  sellingPrice:    49.99, productCost:    15,
  shippingCost:    4.5,   transactionFee: 2,
  shopifyPlanFee:  2.9,   marketingCost:  5,
  refundRate:      2,     monthlyAppsCost: 100,
  packagingCost:   1.5,   taxRate:         0,
  unitsSold:       100,
};

const FAQS: FAQ[] = [
  { q: 'How do I calculate Shopify profit?', a: 'Shopify profit = Revenue − (Product Cost + Shipping + Transaction Fees + Shopify Fees + Marketing + Packaging + Refunds + Taxes). Use this calculator to get an accurate breakdown of every cost.' },
  { q: 'What is Shopify\'s transaction fee?', a: 'If you use Shopify Payments, there is no additional transaction fee. If you use a third-party payment provider, Shopify charges 0.5%–2% depending on your plan (Basic, Shopify, or Advanced).' },
  { q: 'How do I increase Shopify profit margins?', a: 'Increase profit by: (1) Negotiating better product costs, (2) Reducing shipping costs through volume deals, (3) Upgrading your Shopify plan to lower transaction fees, (4) Reducing refund rates through better product descriptions, (5) Optimizing ad spend.' },
  { q: 'What is a good Shopify profit margin?', a: 'A good Shopify profit margin is typically 20–40% for physical products. Margins below 10% are risky, while margins above 50% are excellent. Dropshippers often target 20–30%, while premium brands aim for 40%+.' },
  { q: 'Does this include Shopify subscription fees?', a: 'Yes. Enter your monthly app costs to account for subscription fees. For Shopify plan costs, the calculator uses the Shopify payment processing rate (typically 2.9% + 30¢ for basic plans).' },
];

export default function ShopifyProfitCalculator() {
  const { currency } = useCalculatorStore();
  const fmt = (v: number) => formatCurrency(v, currency);

  const { register, watch, formState: { errors } } = useForm<ShopifyProfitSchema>({
    resolver: zodResolver(shopifyProfitSchema),
    defaultValues: DEFAULTS,
    mode: 'onChange',
  });

  const values = watch();
  const result = useMemo(() => {
    try { return calcShopifyProfit(values); } catch { return null; }
  }, [values]);

  useEffect(() => {
    setPageSEO({
      title: 'Shopify Profit Calculator — Calculate Net Profit After All Fees (Free)',
      description: 'Free Shopify profit calculator. Calculate net profit after product cost, shipping, transaction fees, Shopify fees, marketing and refunds. Get instant breakdown.',
      canonical: '/tool/shopify-profit-calculator',
    });
    injectJsonLd(buildBreadcrumbJsonLd([
      { name: 'Home', url: '/' },
      { name: 'Ecommerce Tools', url: '/tools/ecommerce-tools' },
      { name: 'Shopify Profit Calculator', url: '/tool/shopify-profit-calculator' },
    ]), 'breadcrumb-jsonld');
    injectJsonLd(buildFAQJsonLd(FAQS.map(f => ({ q: f.q, a: f.a }))), 'faq-jsonld');
    injectJsonLd(buildCalculatorJsonLd('Shopify Profit Calculator', '/tool/shopify-profit-calculator',
      'Calculate net Shopify profit after all fees, shipping, marketing and refunds.'), 'app-jsonld');
    track('calculator_open', { tool: 'shopify-profit' });
  }, []);

  const exportData = result ? {
    title:    'Shopify Profit Calculator',
    subtitle: `${values.unitsSold} units @ ${fmt(values.sellingPrice)}`,
    timestamp: new Date().toLocaleString(),
    inputs: [
      { label: 'Selling Price',     value: fmt(values.sellingPrice) },
      { label: 'Product Cost',      value: fmt(values.productCost) },
      { label: 'Shipping Cost',     value: fmt(values.shippingCost) },
      { label: 'Transaction Fee',   value: `${values.transactionFee}%` },
      { label: 'Shopify Fee',       value: `${values.shopifyPlanFee}%` },
      { label: 'Marketing Cost',    value: fmt(values.marketingCost) },
      { label: 'Refund Rate',       value: `${values.refundRate}%` },
      { label: 'Monthly Apps',      value: fmt(values.monthlyAppsCost) },
      { label: 'Packaging',         value: fmt(values.packagingCost) },
      { label: 'Tax Rate',          value: `${values.taxRate}%` },
      { label: 'Units Sold',        value: `${values.unitsSold}` },
    ],
    outputs: [
      { label: 'Revenue',           value: fmt(result.revenue) },
      { label: 'Gross Profit',      value: fmt(result.grossProfit) },
      { label: 'Net Profit',        value: fmt(result.netProfit), highlight: true },
      { label: 'Profit Margin',     value: formatPct(result.profitMargin), highlight: true },
      { label: 'ROI',               value: formatPct(result.roi) },
      { label: 'Profit Per Order',  value: fmt(result.profitPerOrder) },
      { label: 'Monthly Profit',    value: fmt(result.monthlyProfit) },
      { label: 'Annual Projection', value: fmt(result.annualProfit) },
    ],
    formula: 'Net Profit = Revenue − (Product Cost + Shipping + Transaction Fees + Shopify Fees + Marketing + Packaging + Refunds) − Taxes',
  } : { title: 'Shopify Profit Calculator', inputs: [], outputs: [], timestamp: '' };

  const field = (name: keyof ShopifyProfitSchema, label: string, prefix?: string, suffix?: string, hint?: string) => (
    <Input
      label={label}
      type="number"
      step="0.01"
      min="0"
      prefix={prefix}
      suffix={suffix}
      hint={hint}
      error={errors[name]?.message}
      {...register(name, { valueAsNumber: true })}
    />
  );

  return (
    <CalculatorLayout
      breadcrumbs={[
        { label: 'Home', to: '/' },
        { label: 'Ecommerce Tools', to: '/tools/ecommerce-tools' },
        { label: 'Shopify Profit Calculator' },
      ]}
      icon="🛍️"
      title="Shopify Profit Calculator"
      subtitle="Calculate your true Shopify profit after product costs, transaction fees, shipping, marketing, and refunds. Get a complete breakdown in seconds."
      badge="Free"
    >
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_420px] gap-8 items-start">
        {/* FORM */}
        <Card className="p-6">
          <h2 className="font-bold text-white text-lg mb-6">Enter Your Numbers</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {field('sellingPrice',    'Selling Price',       '$', undefined, 'Price per unit')}
            {field('productCost',     'Product Cost',        '$', undefined, 'COGS per unit')}
            {field('shippingCost',    'Shipping Cost',       '$', undefined, 'Per unit outbound')}
            {field('packagingCost',   'Packaging Cost',      '$')}
            {field('transactionFee',  'Transaction Fee',     undefined, '%', 'If not using Shopify Payments')}
            {field('shopifyPlanFee',  'Shopify Fee',         undefined, '%', 'Payment processing rate')}
            {field('marketingCost',   'Marketing Cost',      '$', undefined, 'Per unit (ads / influencer)')}
            {field('monthlyAppsCost', 'Monthly Apps Cost',   '$', undefined, 'Total Shopify apps per month')}
            {field('refundRate',      'Refund Rate',         undefined, '%')}
            {field('taxRate',         'Tax Rate',            undefined, '%', 'Tax on profit')}
            <div className="sm:col-span-2">
              {field('unitsSold', 'Units Sold (Monthly)', undefined, undefined, 'Orders per month')}
            </div>
          </div>
          {result && (
            <div className="mt-6 pt-6 border-t border-slate-700">
              <ExportButtons data={exportData} toolName="shopify-profit" />
            </div>
          )}
        </Card>

        {/* RESULTS */}
        {result ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-3">
              <ResultCard label="Net Profit" value={fmt(result.netProfit)} subValue={`${formatPct(result.profitMargin)} margin`} trend={result.netProfit >= 0 ? 'up' : 'down'} highlight icon={<DollarSign className="w-4 h-4" />} />
              <ResultCard label="ROI" value={formatPct(result.roi)} trend={result.roi >= 0 ? 'up' : 'down'} icon={<TrendingUp className="w-4 h-4" />} />
              <ResultCard label="Revenue" value={fmt(result.revenue)} icon={<ShoppingCart className="w-4 h-4" />} />
              <ResultCard label="Profit / Order" value={fmt(result.profitPerOrder)} icon={<BarChart3 className="w-4 h-4" />} />
            </div>

            {/* Projections */}
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Projections</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-slate-500">Monthly</p>
                  <p className="font-black text-white text-lg">{fmt(result.monthlyProfit)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Annual</p>
                  <p className="font-black text-white text-lg">{fmt(result.annualProfit)}</p>
                </div>
              </div>
            </Card>

            {/* Scenarios */}
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">Scenarios</h3>
              <div className="space-y-2">
                {([['best', '🟢 Best Case', 'text-success-400'], ['expected', '🔵 Expected', 'text-brand-300'], ['worst', '🔴 Worst Case', 'text-danger-400']] as const).map(([key, label, cls]) => (
                  <div key={key} className="flex justify-between items-center text-sm">
                    <span className={`font-medium ${cls}`}>{label}</span>
                    <span className="text-white font-bold">{fmt(result.scenarios[key].netProfit)}</span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Pie Chart */}
            <Card className="p-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-4">Cost Breakdown</h3>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={result.costBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" paddingAngle={2}>
                    {result.costBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 12, color: '#fff', fontSize: 12 }} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
                </PieChart>
              </ResponsiveContainer>
            </Card>
          </div>
        ) : (
          <Card className="p-6 flex items-center justify-center min-h-[300px]">
            <p className="text-slate-500 text-sm">Fill in the form to see results</p>
          </Card>
        )}
      </div>

      {/* SEO Content */}
      <section className="mt-16 prose-custom">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">What Is Shopify Profit?</h2>
            <p className="text-slate-400 leading-relaxed">
              Shopify profit is your revenue minus every cost associated with selling — product cost (COGS), shipping, Shopify transaction fees, payment processing fees, marketing spend, packaging, refunds, and taxes. Many store owners focus on revenue alone and are surprised when margins are thin.
            </p>
            <p className="text-slate-400 leading-relaxed mt-3">
              This calculator gives you a complete view of true profitability on a per-unit and monthly basis, plus annual projections and three-scenario analysis.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white mb-4">How to Calculate Shopify Profit</h2>
            <div className="formula-block">
              <p className="text-slate-400">Revenue = Selling Price × Units Sold</p>
              <p className="text-slate-400">Gross Profit = Revenue − (COGS + Shipping + Fees + Packaging)</p>
              <p className="text-slate-400">Net Profit = Gross Profit − (Refunds + Marketing + Apps + Tax)</p>
              <p className="gradient-text font-bold">Profit Margin = Net Profit / Revenue × 100</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: '🚫 Common Mistake #1', body: 'Forgetting Shopify transaction fees. On a Basic plan with a third-party processor, you pay 2% per transaction on top of your payment processor fee.' },
            { title: '🚫 Common Mistake #2', body: 'Ignoring refund rates. A 5% refund rate can eliminate 15-30% of your expected profit. Build it into every financial projection.' },
            { title: '✅ Quick Win', body: 'Upgrade your Shopify plan if your volume justifies it. Moving from Basic (2.9%) to Shopify plan (2.6%) saves $3 per $1,000 in sales.' },
          ].map((c, i) => (
            <Card key={i} className="p-5">
              <h3 className="font-bold text-white mb-2">{c.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{c.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <FAQSection faqs={FAQS} />
      <RelatedCalculators exclude="/tool/shopify-profit-calculator" />
    </CalculatorLayout>
  );
}
