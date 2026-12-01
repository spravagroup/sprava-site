// Conversion events (ТЗ 12.2). Pushed to dataLayer for GTM and, when GA4 is loaded directly
// (NEXT_PUBLIC_GA_ID), sent as GA4 events. Nothing is sent before cookie consent: without
// consent neither gtag nor GTM is on the page, so the pushes just sit in an unused array.
export function track(event: string, params: Record<string, string> = {}) {
  if (typeof window === 'undefined') return;
  const w = window as any;
  (w.dataLayer ??= []).push({ event, ...params });
  if (typeof w.gtag === 'function' && w.__spravaGa) w.gtag('event', event, params);
}
