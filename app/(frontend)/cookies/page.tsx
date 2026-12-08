import type { Metadata } from 'next';
import { CookieSettings } from '@/components/CookieConsent';

export const metadata: Metadata = { title: 'Налаштування cookies', robots: { index: false } };

export default function Cookies() {
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap stack" style={{ gap: 24 }}>
        <div className="page-title">
          <p className="eyebrow">Cookies</p>
          <h1 className="h2">Налаштування cookies</h1>
          <p className="lead">Оберіть, які cookies дозволити. Вибір зберігається в цьому браузері.</p>
        </div>
        <CookieSettings />
      </div>
    </section>
  );
}
