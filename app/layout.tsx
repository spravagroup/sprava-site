import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ConsultProvider } from '@/components/Consult';
import { Footer } from '@/components/Footer';
import { Header, MobileBar } from '@/components/Header';
import { SITE } from '@/lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві', template: '%s · SPRAVA' },
  description:
    'Купівля, продаж та оренда нерухомості у Вінниці та Києві. Ексклюзивне представництво: у кожній угоді працюємо лише на вашій стороні.',
  openGraph: { type: 'website', locale: 'uk_UA', siteName: SITE.name },
  robots: process.env.VERCEL_ENV === 'production' ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#243B2E' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body>
        <a href="#main" className="skip">
          Перейти до вмісту
        </a>
        <ConsultProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <MobileBar />
        </ConsultProvider>
      </body>
    </html>
  );
}
