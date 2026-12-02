import Image from 'next/image';
import Link from 'next/link';
import { ConsultButton } from '@/components/Consult';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import { getGlobal, getOffices, getTeam, mapUrl, mediaUrl, phoneKey, seoMetadata } from '@/lib/cms';
import { getOffers, type Offer } from '@/lib/feed';
import team from '@/public/img/team.jpg';

export const generateMetadata = () =>
  seoMetadata('about', {
    title: 'Про нас',
    description: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві. Місія, цінності, команда і підхід: ексклюзивне представництво інтересів клієнта.',
    canonical: '/pro-nas',
  });

export default async function About() {
  const [g, people, offices, offers] = await Promise.all([
    getGlobal('about'),
    getTeam(),
    getOffices(),
    getOffers().catch(() => [] as Offer[]),
  ]);
  return (
    <>
      <section className="dark hero" aria-labelledby="about-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="about-title" className="h1" style={{ fontSize: 'clamp(40px, 4.6vw, 68px)' }}>
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
          </div>
          <HeroMedia media={g.heroImage} fallback={team} fallbackAlt="Ілюстрація: робоча зустріч в офісі" />
        </div>
      </section>

      {g.mission && (
        <section className="section" aria-labelledby="mission-title">
          <div className="wrap two-col">
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Місія</p>
              <h2 id="mission-title" className="h2">
                {g.missionTitle}
              </h2>
            </div>
            <div className="stack" style={{ gap: 20 }}>
              <p style={{ margin: 0, fontSize: 'clamp(22px, 2vw, 28px)', lineHeight: 1.35, letterSpacing: '-0.03em', color: 'var(--forest)' }}>{g.mission}</p>
              {g.missionMore && <p className="lead">{g.missionMore}</p>}
            </div>
          </div>
        </section>
      )}

      {g.values && g.values.length > 0 && (
        <section className="section pale" aria-labelledby="values-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Цінності</p>
              <h2 id="values-title" className="h2">
                {g.valuesTitle}
              </h2>
            </div>
            <ul className="tiles">
              {g.values.map((v, i) => {
                const dark = i % 4 === 0 || i % 4 === 3;
                return (
                  <li key={v.id ?? v.title} className={dark ? 'tile-dark' : 'tile-lime'}>
                    <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="tile-n">{String(i + 1).padStart(2, '0')}</span>
                      <Mark style={{ width: 32, height: 32 }} color={dark ? 'var(--lime)' : 'var(--forest)'} />
                    </span>
                    <span className="tile-t">{v.title}</span>
                    {v.text && <span className="tile-d">{v.text}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {g.approach && g.approach.length > 0 && (
        <section className="section" aria-labelledby="approach-title">
          <div className="wrap two-col">
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Наш підхід</p>
              <h2 id="approach-title" className="h2">
                {g.approachTitle}
              </h2>
            </div>
            <div className="stack" style={{ gap: 16, alignItems: 'flex-start' }}>
              {g.approach.map((p) => (
                <p key={p.id ?? p.text.slice(0, 20)} className="lead" style={{ maxWidth: 760 }}>
                  {p.text}
                </p>
              ))}
              {g.approachTagline && (
                <p style={{ margin: '8px 0 0', fontSize: 22, fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--forest)' }}>{g.approachTagline}</p>
              )}
              <Link href="/nash-pidkhid" className="btn btn-outline" style={{ marginTop: 8 }}>
                Як це працює <Icon name="arrow" size={18} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {people.length > 0 && (
        <section className="section pale" aria-labelledby="team-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Команда</p>
              <h2 id="team-title" className="h2">
                {g.teamTitle}
              </h2>
            </div>
            <ul className="grid-cards" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {people.map((m) => {
                const photo = mediaUrl(m.photo, 'card');
                const office = typeof m.office === 'object' ? m.office : null;
                const agent = agentLink(m.name, m.phone, offers);
                const inner = (
                  <>
                    <span className="card-img team-ph" style={{ aspectRatio: '4 / 5' }}>
                      {photo ? <Image src={photo} alt={m.name} fill sizes="300px" /> : <Icon name="user" size={56} stroke={1.5} />}
                    </span>
                    <span className="card-body">
                      <span className="card-title" style={{ fontSize: 18 }}>
                        {m.name}
                      </span>
                      <span className="card-meta">
                        {m.role}
                        {office ? ` · ${office.city}` : ''}
                      </span>
                      {agent && (
                        <span className="card-meta" style={{ color: 'var(--forest)', fontWeight: 500 }}>
                          Об'єкти агента ({agent.count}) →
                        </span>
                      )}
                    </span>
                  </>
                );
                return (
                  <li key={m.id} style={{ display: 'flex' }}>
                    {agent ? (
                      <Link href={agent.href} className="card" style={{ flex: 1 }}>
                        {inner}
                      </Link>
                    ) : (
                      <div className="card card-static" style={{ flex: 1 }}>
                        {inner}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {offices.length > 0 && (
        <section className="section" aria-labelledby="cities-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Де ми працюємо</p>
              <h2 id="cities-title" className="h2">
                {g.citiesTitle}
              </h2>
            </div>
            <div className="cities">
              {offices.map((o) => (
                <div key={o.id} className="city">
                  <span className="eyebrow">Офіс</span>
                  <span className="city-n">{o.city}</span>
                  <span>
                    {o.address}
                    {o.note ? ` (${o.note})` : ''}
                  </span>
                  <a href={mapUrl(o)} target="_blank" rel="noopener" className="city-link">
                    Як дістатися <Icon name="arrow" size={16} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="wrap section" aria-label="Консультація">
        <div className="closing-panel">
          <Mark className="cp-mark" color="var(--forest)" />
          <h2 className="h2">
            {g.closingTitle} {g.closingAccent && <span style={{ display: 'block' }}>{g.closingAccent}</span>}
          </h2>
          <ConsultButton className="btn btn-primary btn-lg btn-arrow">
            Безкоштовна консультація{' '}
            <span className="arr">
              <Icon name="arrow" size={18} />
            </span>
          </ConsultButton>
        </div>
      </section>
    </>
  );
}

const nameKey = (v?: string | null) =>
  (v ?? '').toLowerCase().replace(/['’ʼ`]/g, '').split(/\s+/).filter(Boolean).sort().join(' ');

/** Link to the catalog filtered by this person's LigaPro agent name: matched by name, or else by phone. */
function agentLink(name: string, phone: string | null | undefined, offers: Offer[]) {
  const named = offers.filter((o) => o.agent.name);
  let agentName = named.find((o) => nameKey(o.agent.name) === nameKey(name))?.agent.name;
  const key = phoneKey(phone);
  if (!agentName && key.length === 9) {
    const counts = new Map<string, number>();
    for (const o of named) if (phoneKey(o.agent.phone) === key) counts.set(o.agent.name, (counts.get(o.agent.name) ?? 0) + 1);
    agentName = [...counts].sort((x, y) => y[1] - x[1])[0]?.[0];
  }
  if (!agentName) return null;
  const mine = named.filter((o) => o.agent.name === agentName);
  if (!mine.length) return null;
  const onlyRent = mine.every((o) => o.deal === 'rent');
  return {
    count: mine.filter((o) => o.deal === (onlyRent ? 'rent' : 'sale')).length,
    href: `/nerukhomist?agent=${encodeURIComponent(agentName)}${onlyRent ? '&deal=rent' : ''}`,
  };
}
