import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from '@/components/layout/Header';
import { useCalculatorStore } from '@/store/calculatorStore';

// Pages — lazy would be ideal but eager import is fine for Vite
import EcommerceHub          from '@/pages/tools/EcommerceHub';
import ShopifyProfitCalc     from '@/pages/tool/ShopifyProfitCalculator';
import DiscountCalc          from '@/pages/tool/DiscountCalculator';
import ProfitMarginCalc      from '@/pages/tool/ProfitMarginCalculator';
import BreakEvenCalc         from '@/pages/tool/BreakEvenCalculator';
import AmazonFBACalc         from '@/pages/tool/AmazonFBACalculator';
import GSTCalc               from '@/pages/tool/GSTCalculator';
import VATCalc               from '@/pages/tool/VATCalculator';
import PricingCalc           from '@/pages/tool/PricingCalculator';

export default function App() {
  const { darkMode } = useCalculatorStore();

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-slate-950 flex flex-col">
        <Header />
        <main className="flex-1">
          <Routes>
            <Route path="/"                                element={<Navigate to="/tools/ecommerce-tools" replace />} />
            <Route path="/tools/ecommerce-tools"           element={<EcommerceHub />} />
            <Route path="/tool/shopify-profit-calculator"  element={<ShopifyProfitCalc />} />
            <Route path="/tool/discount-calculator"        element={<DiscountCalc />} />
            <Route path="/tool/profit-margin-calculator"   element={<ProfitMarginCalc />} />
            <Route path="/tool/break-even-calculator"      element={<BreakEvenCalc />} />
            <Route path="/tool/amazon-fba-calculator"      element={<AmazonFBACalc />} />
            <Route path="/tool/gst-calculator"             element={<GSTCalc />} />
            <Route path="/tool/vat-calculator"             element={<VATCalc />} />
            <Route path="/tool/pricing-calculator"         element={<PricingCalc />} />
            <Route path="*"                                element={<Navigate to="/tools/ecommerce-tools" replace />} />
          </Routes>
        </main>
        <footer className="border-t border-slate-800 py-8 px-6 text-center">
          <p className="text-slate-500 text-sm">
            Free ecommerce calculators · No signup · All calculations in your browser
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}
