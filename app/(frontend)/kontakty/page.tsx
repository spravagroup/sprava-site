import { LeadForm } from '@/components/LeadForm';
import { Offices } from '@/components/Offices';
import { getGlobal, getOffices, getSettings, mapUrl, seoMetadata } from '@/lib/cms';
import { SITE, phonePretty, telHref, viberHref } from '@/lib/site';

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
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 8 }}>
              {s.phone && (
                <a className="btn btn-primary" href={telHref(s.phone)} data-track="phone">
                  {phonePretty(s.phone)}
                </a>
              )}
              {s.viber && (
                <a className="btn btn-outline" href={viberHref(s.viber)} data-track="viber">
                  Viber
                </a>
              )}
              {s.telegram && (
                <a className="btn btn-outline" href={s.telegram} target="_blank" rel="noopener" data-track="telegram">
                  Telegram
                </a>
              )}
              {s.email && (
                <a className="btn btn-outline" href={`mailto:${s.email}`} data-track="email">
                  {s.email}
                </a>
              )}
            </div>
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
