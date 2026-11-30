import type { Metadata } from 'next';
import { LeadForm } from '@/components/LeadForm';
import { Offices } from '@/components/Offices';
import { OFFICES, SITE } from '@/lib/site';

export const metadata: Metadata = {
  title: 'Контакти',
  description: 'Офіси SPRAVA Property Group у Вінниці (вул. 600-річчя, 1) та Києві (вул. Глибочицька, 17А). Графік роботи і форма зв’язку.',
  alternates: { canonical: '/kontakty' },
};

export default function Contacts() {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.name,
    url: SITE.url,
    telephone: SITE.phone ? `+${SITE.phone.replace(/\D/g, '')}` : undefined,
    location: Object.values(OFFICES).map((o) => ({
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: o.city, streetAddress: o.address, addressCountry: 'UA' },
    })),
  };
  return (
    <>
      <section className="section" style={{ paddingTop: 56 }} aria-labelledby="contacts-title">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Контакти</p>
            <h1 id="contacts-title" className="h2">
              Приходьте в офіс або залиште заявку
            </h1>
          </div>
          <Offices />
        </div>
      </section>
      <section className="section pale" aria-labelledby="write-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Зв&apos;язок</p>
            <h2 id="write-title" className="h2">
              Напишіть нам
            </h2>
            <p className="lead">Опишіть задачу — менеджер зателефонує в робочий час.</p>
          </div>
          <div className="form-card">
            <LeadForm kind="contact" submitLabel="Надіслати" fields={['name', 'phone', 'message']} />
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
