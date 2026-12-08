import { LeadForm } from '@/components/LeadForm';
import { Icon, Mark } from '@/components/Icon';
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
  const hours = offices.find((o) => o.hours?.length)?.hours?.map((h) => h.line).join(', у вихідні — ').replace('Сб–Нд: ', '') ?? '';
  return (
    <>
      <section className="dark hero contacts-hero" aria-labelledby="contacts-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Контакти</p>
            <h1 id="contacts-title" className="h1">
              {splitAccent(g.title)}
            </h1>
            {offices.length > 0 && (
              <p className="lead">
                {offices.length === 2 ? `Два офіси — у ${offices.map((o) => (o.city === 'Київ' ? 'Києві' : o.city === 'Вінниця' ? 'Вінниці' : o.city)).join(' та ')}.` : ''} {hours}
              </p>
            )}
          </div>
          <div className="channels">
            {s.phone && (
              <a href={telHref(s.phone)} data-track="phone" className="ch ch-phone">
                <span>
                  <small>Телефонуйте</small>
                  <b>{phonePretty(s.phone)}</b>
                </span>
                <span className="ch-ic">
                  <Icon name="phone" size={22} />
                </span>
              </a>
            )}
            {s.viber && (
              <a href={viberHref(s.viber)} data-track="viber" className="ch">
                <small>Пишіть у</small>
                <b>Viber →</b>
              </a>
            )}
            {s.telegram && (
              <a href={s.telegram} target="_blank" rel="noopener" data-track="telegram" className="ch">
                <small>Пишіть у</small>
                <b>Telegram →</b>
              </a>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`} data-track="email" className="ch ch-wide">
                <span>
                  <small>Email</small>
                  <b>{s.email}</b>
                </span>
                <span style={{ color: 'var(--lime)' }}>→</span>
              </a>
            )}
          </div>
        </div>
      </section>

      {offices.length > 0 && (
        <section className="section" aria-labelledby="offices-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Офіси</p>
              <h2 id="offices-title" className="h2">
                Де нас знайти
              </h2>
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
                phone: o.phone || '',
              }))}
            />
          </div>
        </section>
      )}

      <section className="wrap section" style={{ paddingTop: 0 }} aria-labelledby="write-title">
        <div className="form-panel lime-panel">
          <Mark className="fp-mark" color="var(--forest)" />
          <div className="stack" style={{ gap: 20, flex: '1 1 340px', position: 'relative' }}>
            <p className="eyebrow">Зворотний зв&apos;язок</p>
            <h2 id="write-title" className="h2">
              {g.formTitle}
            </h2>
            {g.formLead && <p className="lead">{g.formLead}</p>}
            <span className="reply-note">
              <span className="live-dot dark" aria-hidden="true" /> Відповідаємо протягом робочого дня
            </span>
          </div>
          <div className="form-card" style={{ flex: '1.2 1 440px', minWidth: 0, position: 'relative' }}>
            <LeadForm kind="contact" submitLabel="Надіслати" fields={['name', 'phone', 'message']} />
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}

/** «Приходьте в офіс або залиште заявку» → the part after «або» in lime. */
function splitAccent(t?: string | null) {
  const title = t ?? '';
  const i = title.indexOf(' або ');
  if (i < 0) return title;
  return (
    <>
      {title.slice(0, i)} <span className="accent">{title.slice(i + 1)}</span>
    </>
  );
}
