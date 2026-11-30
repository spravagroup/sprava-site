import { LeadForm } from '@/components/LeadForm';
import { Offices } from '@/components/Offices';
import { getGlobal, getOffices, getSettings, mapUrl, seoMetadata } from '@/lib/cms';
import { SITE } from '@/lib/site';

export const generateMetadata = () =>
  seoMetadata('contacts', {
    title: 'Контакти',
    description: 'Офіси SPRAVA Property Group у Вінниці та Києві. Адреси, графік роботи і форма зв’язку.',
    canonical: '/kontakty',
  });

export default async function Contacts() {
  const [g, offices, s] = await Promise.all([getGlobal('contacts'), getOffices(), getSettings()]);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateAgent',
    name: SITE.name,
    url: SITE.url,
    telephone: s.phone ? `+${s.phone.replace(/\D/g, '')}` : undefined,
    email: s.email || undefined,
    location: offices.map((o) => ({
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
              {g.title}
            </h1>
          </div>
          <Offices
            offices={offices.map((o) => ({
              id: o.id,
              city: o.city,
              address: o.address,
              note: o.note,
              hours: (o.hours ?? []).map((h) => h.line),
              map: mapUrl(o),
              mapQuery: o.mapQuery || `${o.city}, ${o.address}`,
              instagram: o.instagram,
              phone: o.phone || s.phone,
            }))}
          />
        </div>
      </section>
      <section className="section pale" aria-labelledby="write-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Зв&apos;язок</p>
            <h2 id="write-title" className="h2">
              {g.formTitle}
            </h2>
            {g.formLead && <p className="lead">{g.formLead}</p>}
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
