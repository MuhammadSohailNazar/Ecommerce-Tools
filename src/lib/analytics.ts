// Cloudflare Web Analytics integration + custom event tracking

declare global {
  interface Window {
    __cfAnalytics?: {
      track: (event: string, data?: Record<string, unknown>) => void;
    };
  }
}

type AnalyticsEvent =
  | 'calculator_open'
  | 'calculation_performed'
  | 'export_csv'
  | 'export_pdf'
  | 'share_link'
  | 'currency_changed'
  | 'scenario_changed'
  | 'hub_view'
  | 'hub_tool_click';

interface EventData {
  tool?: string;
  currency?: string;
  scenario?: string;
  value?: number;
  [key: string]: unknown;
}

export function track(event: AnalyticsEvent, data?: EventData): void {
  if (import.meta.env.DEV) {
    console.debug('[Analytics]', event, data);
    return;
  }
  try {
    window.__cfAnalytics?.track(event, data);
    // Also send to our worker endpoint for custom analytics
    void fetch(`${import.meta.env.VITE_API_BASE_URL ?? ''}/api/analytics`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, data, ts: Date.now() }),
      keepalive: true,
    });
  } catch {
    // silent fail — analytics must never break the app
  }
}
