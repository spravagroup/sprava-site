'use client';
import Link from 'next/link';
import Script from 'next/script';
import { useEffect, useState } from 'react';
import { track } from '@/lib/track';

type Consent = { analytics: boolean; ads: boolean; at: string };
const KEY = 'sprava-consent-v1';
const GTM = process.env.NEXT_PUBLIC_GTM_ID;
const GA = process.env.NEXT_PUBLIC_GA_ID;
const EVENT = 'sprava-consent';

function read(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v ? (JSON.parse(v) as Consent) : null;
  } catch {
    return null;
  }
}
function save(c: Omit<Consent, 'at'>) {
  const v = { ...c, at: new Date().toISOString() };
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {}
  window.dispatchEvent(new Event(EVENT));
}

function useConsent() {
  const [c, setC] = useState<Consent | null | undefined>(undefined);
  useEffect(() => {
    const upd = () => setC(read());
    upd();
    window.addEventListener(EVENT, upd);
    return () => window.removeEventListener(EVENT, upd);
  }, []);
  return c;
}

/** Banner + tags. GTM (GA4, Meta Pixel inside it) loads only after consent, with Google consent mode set to match. */
/** Conversion events for GTM/GA4 (ТЗ 12.2): phone, Viber, Telegram, socials and moves into the catalog. */
function useClickTracking() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a');
      if (!a) return;
      const kind = a.getAttribute('data-track');
      if (kind) track('contact_click', { contact_type: kind, link_url: a.href });
      else if (a.pathname?.startsWith('/nerukhomist') && location.pathname !== a.pathname) track('catalog_click', { link_url: a.href });
    };
    document.addEventListener('click', onClick, { capture: true });
    return () => document.removeEventListener('click', onClick, { capture: true });
  }, []);
}

export function CookieConsent() {
  useClickTracking();
  const c = useConsent();
  const allowed = c && (c.analytics || c.ads);
  return (
    <>
      {GTM && allowed && (
        <Script id="gtm" strategy="afterInteractive">{`
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}
gtag('consent','default',{analytics_storage:'${c!.analytics ? 'granted' : 'denied'}',ad_storage:'${c!.ads ? 'granted' : 'denied'}',ad_user_data:'${c!.ads ? 'granted' : 'denied'}',ad_personalization:'${c!.ads ? 'granted' : 'denied'}'});
(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM}');`}</Script>
      )}
      {GA && !GTM && allowed && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;window.__spravaGa=true;
gtag('consent','default',{analytics_storage:'${c!.analytics ? 'granted' : 'denied'}',ad_storage:'${c!.ads ? 'granted' : 'denied'}',ad_user_data:'${c!.ads ? 'granted' : 'denied'}',ad_personalization:'${c!.ads ? 'granted' : 'denied'}'});
gtag('js',new Date());gtag('config','${GA}');`}</Script>
        </>
      )}
      {c === null && (
        <div className="cookie" role="region" aria-label="Згода на cookies">
          <p style={{ margin: 0 }}>
            Ми використовуємо cookies для аналітики й реклами лише з вашої згоди. Необхідні cookies (форми, вибір міста) працюють завжди.{' '}
            <Link href="/cookies">Налаштувати</Link>
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => save({ analytics: false, ads: false })}>
              Лише необхідні
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => save({ analytics: true, ads: true })}>
              Прийняти всі
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function CookieSettings() {
  const c = useConsent();
  const [a, setA] = useState(false);
  const [ads, setAds] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (c) {
      setA(c.analytics);
      setAds(c.ads);
    }
  }, [c]);
  const rows: [string, string, boolean, ((v: boolean) => void) | null][] = [
    ['Необхідні', 'Форми заявок, вибір міста, запам’ятовування цього вибору. Завжди увімкнені.', true, null],
    ['Аналітика', 'Google Analytics 4 — як відвідувачі користуються сайтом.', a, setA],
    ['Реклама', 'Meta Pixel і Google Ads — показ реклами тим, хто був на сайті.', ads, setAds],
  ];
  return (
    <div className="stack" style={{ gap: 16, maxWidth: 720 }}>
      {rows.map(([t, d, v, set]) => (
        <label key={t} className="cookie-row">
          <span className="stack" style={{ gap: 4 }}>
            <strong style={{ fontWeight: 500 }}>{t}</strong>
            <span className="muted" style={{ fontSize: 14 }}>{d}</span>
          </span>
          <input type="checkbox" checked={v} disabled={!set} onChange={(e) => set?.(e.target.checked)} style={{ width: 22, height: 22, accentColor: 'var(--forest)' }} />
        </label>
      ))}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            save({ analytics: a, ads });
            setSaved(true);
          }}
        >
          Зберегти вибір
        </button>
        {saved && <span role="status">Збережено. Зміни діятимуть з наступного завантаження сторінки.</span>}
      </div>
    </div>
  );
}
