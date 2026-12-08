import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ConsultProvider } from '@/components/Consult';
import { CookieConsent } from '@/components/CookieConsent';
import { Footer } from '@/components/Footer';
import { Header, MobileBar } from '@/components/Header';
import { Reveal } from '@/components/Reveal';
import { ScrollTop } from '@/components/ScrollTop';
import { getSettings } from '@/lib/cms';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві', template: '%s · SPRAVA' },
  description:
    'Купівля, продаж та оренда нерухомості у Вінниці та Києві. Ексклюзивне представництво: у кожній угоді працюємо лише на вашій стороні.',
  openGraph: { type: 'website', locale: 'uk_UA', siteName: SITE.name },
  robots: process.env.ALLOW_INDEXING === '1' ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#243B2E' };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  return (
    <html lang="uk">
      <body>
        <a href="#main" className="skip">
          Перейти до вмісту
        </a>
        <ConsultProvider>
          <Header phone={s.phone} />
          <main id="main">{children}</main>
          <Footer />
          <Reveal />
          <ScrollTop />
          <MobileBar phone={s.phone} />
          <CookieConsent />
        </ConsultProvider>
      </body>
    </html>
  );
}
