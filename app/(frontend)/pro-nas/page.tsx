import Image from 'next/image';
import Link from 'next/link';
import { ConsultButton } from '@/components/Consult';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import { TeamGrid, type TeamPerson } from '@/components/TeamGrid';
import { getGlobal, getOffices, getTeam, mediaUrl, phoneKey, seoMetadata } from '@/lib/cms';
import { getOffers, type Offer } from '@/lib/feed';
import meeting from '@/public/img/meeting.jpg';
import team_img from '@/public/img/team.jpg';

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
  const cityKey = (c?: string | null) => (c === 'Київ' ? 'kyiv' : c === 'Вінниця' ? 'vin' : null);
  const sale = offers.filter((o) => o.deal === 'sale');
  const team: TeamPerson[] = people.map((m) => {
    const office = typeof m.office === 'object' ? m.office : null;
    return {
      id: m.id,
      name: m.name,
      meta: [m.role, office?.city].filter(Boolean).join(' · '),
      photo: mediaUrl(m.photo, 'card'),
      city: cityKey(office?.city) as TeamPerson['city'],
      lead: !/агент/i.test(m.role ?? ''),
      agent: agentLink(m.name, m.phone, offers),
    };
  });
  const mission = g.mission ?? '';
  const hl = 'зважені рішення';
  const hi = mission.indexOf(hl);
  return (
    <>
      <section className="dark hero" aria-labelledby="about-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="about-title" className="h1" style={{ fontSize: 'clamp(40px, 5.4vw, 80px)' }}>
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
            {team.length > 0 && (
              <a href="#team" className="btn btn-lime btn-lg btn-arrow" style={{ alignSelf: 'flex-start' }}>
                Познайомитись з командою{' '}
                <span className="arr" style={{ transform: 'rotate(90deg)' }}>
                  <Icon name="arrow" size={18} />
                </span>
              </a>
            )}
          </div>
          <HeroMedia media={g.heroImage} fallback={team_img} fallbackAlt="Ілюстрація: робоча зустріч в офісі" shape="br">
            <div className="hero-badge trio">
              <span>
                <b>{offices.length || 2}</b>
                <span>офіси</span>
              </span>
              {team.length > 0 && (
                <span>
                  <b>{team.length}</b>
                  <span>у команді</span>
                </span>
              )}
              {sale.length > 0 && (
                <span>
                  <b>{sale.length}</b>
                  <span>у продажу</span>
                </span>
              )}
            </div>
          </HeroMedia>
        </div>
      </section>

      {mission && (
        <section className="section" aria-labelledby="mission-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <p className="eyebrow" id="mission-title">
              Місія{g.missionTitle ? ` · ${g.missionTitle}` : ''}
            </p>
            <p className="manifest">
              {hi >= 0 ? (
                <>
                  {mission.slice(0, hi)}
                  <mark>{hl}</mark>
                  {mission.slice(hi + hl.length)}
                </>
              ) : (
                mission
              )}
            </p>
            {g.missionMore && (
              <div className="manifest-more">
                <p className="lead">{g.missionMore}</p>
                <span className="manifest-img">
                  <Image src={meeting} alt="" fill sizes="380px" />
                </span>
              </div>
            )}
          </div>
        </section>
      )}

      {g.values && g.values.length > 0 && (
        <section className="section pale" aria-labelledby="values-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Цінності</p>
              <h2 id="values-title" className="h2">
                {g.valuesTitle}
              </h2>
            </div>
            <div className="x-cards values">
              {g.values.map((v, i) => (
                <div key={v.id ?? v.title} className={`x-card ${['dark', 'lime', 'white', 'dark'][i % 4]}-bg`}>
                  <span className="x-k">{String(i + 1).padStart(2, '0')}</span>
                  <b className="v-t">{v.title}</b>
                  {v.text && <span className="x-d">{v.text}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {g.approach && g.approach.length > 0 && (
        <section className="wrap section" aria-labelledby="approach-title">
          <div className="appr">
            <div className="appr-card dark">
              <Mark className="appr-mark" />
              <p className="eyebrow">Наш підхід</p>
              <h2 id="approach-title" className="h2">
                {g.approachTitle}
              </h2>
              {g.approachTagline && <p className="appr-tag">{g.approachTagline}</p>}
              <Link href="/nash-pidkhid" className="appr-link">
                Як ми працюємо <Icon name="arrow" size={18} />
              </Link>
            </div>
            <ol className="appr-list">
              {g.approach.map((p, i) => (
                <li key={p.id ?? p.text.slice(0, 20)}>
                  <b>{i + 1}</b>
                  <span>{p.text}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {team.length > 0 && (
        <section id="team" className="section pale" aria-labelledby="team-title">
          <div className="wrap stack" style={{ gap: 24 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Команда</p>
              <h2 id="team-title" className="h2">
                {g.teamTitle}
              </h2>
            </div>
            <TeamGrid people={team} />
          </div>
        </section>
      )}

      {offices.length > 0 && (
        <section className="section" aria-labelledby="cities-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Де ми працюємо</p>
              <h2 id="cities-title" className="h2">
                {g.citiesTitle}
              </h2>
            </div>
            <div className="cities2">
              {offices.map((o, i) => {
                const key = cityKey(o.city);
                const n = key ? sale.filter((x) => x.region === key).length : 0;
                return (
                  <Link key={o.id} href={key ? `/nerukhomist?city=${key}` : '/nerukhomist'} className={`city2 ${i % 2 ? 'lime-bg' : 'dark-bg'}`}>
                    <Mark className="city2-mark" color={i % 2 ? 'var(--forest)' : 'var(--lime)'} />
                    <span className="city2-k">{i === 0 ? 'Головний офіс' : 'Офіс'}</span>
                    <b className="city2-n">{o.city}</b>
                    <span>{[o.address, o.note].filter(Boolean).join(' · ')}</span>
                    <span className="city2-f">
                      {n > 0 ? (
                        <span>
                          <b>{n}</b>
                          <br />
                          об&apos;єктів у продажу
                        </span>
                      ) : (
                        <span>Дивитись об&apos;єкти</span>
                      )}
                      <span className="city2-arr">
                        <Icon name="arrow" size={20} />
                      </span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="wrap section" style={{ paddingTop: 0 }} aria-label="Консультація">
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
