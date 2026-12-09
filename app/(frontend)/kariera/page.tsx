import { CareerForm } from '@/components/CareerForm';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import Image from 'next/image';
import Link from 'next/link';
import { getGlobal, getOffices, getVacancies, mediaUrl, seoMetadata } from '@/lib/cms';
import agent from '@/public/img/agent.jpg';

export const generateMetadata = () =>
  seoMetadata('career', {
    title: "Кар'єра в нерухомості",
    description: 'Вакансії SPRAVA Property Group у Вінниці та Києві: агенти з нерухомості та інші фахівці. Навчання, наставник, юрист у команді.',
    canonical: '/kariera',
  });

const BENEFIT_ICON = ['play', 'shield', 'user'] as const;

export default async function Career() {
  const [g, vacancies, offices] = await Promise.all([getGlobal('career'), getVacancies(), getOffices()]);
  const roles = Array.from(new Set(vacancies.map((v) => v.title)));
  // Test version only: sample photos, so the blocks can be seen before the agency sends real ones.
  const demo = process.env.VERCEL_GIT_COMMIT_REF === 'redesign';
  const demoOffice = ['/img/meeting.jpg', '/img/team.jpg', '/img/agent.jpg', '/img/cases/case1.jpg', '/img/cases/case2.jpg'].map((url) => ({ url, alt: 'Тестове фото' }));
  const demoLife = ['/img/team.jpg', '/img/meeting.jpg', '/img/agent.jpg', '/img/cases/case1.jpg', '/img/cases/case2.jpg', '/img/cases/case3.jpg'].map((url) => ({ url, alt: 'Тестове фото' }));
  const toPhotos = (list: typeof g.lifePhotos, alt: string) =>
    (list ?? [])
      .map((m) => (typeof m === 'object' && m ? { url: mediaUrl(m, 'card') ?? mediaUrl(m), alt: m.alt || alt } : null))
      .filter((x): x is { url: string; alt: string } => !!x?.url);
  const officePhotosReal = toPhotos(g.officePhotos, 'Офіс SPRAVA').slice(0, 5);
  const officePhotos = demo && officePhotosReal.length === 0 ? demoOffice : officePhotosReal;
  const lifePhotosReal = toPhotos(g.lifePhotos, 'Команда SPRAVA').slice(0, 12);
  const lifePhotos = demo && lifePhotosReal.length === 0 ? demoLife : lifePhotosReal;
  const lifeVideos = (g.lifeVideos ?? []).map((v) => youtube(v.url)).filter((x): x is { id: string; short: boolean } => !!x);
  const cities = Array.from(new Set(vacancies.map((v) => (typeof v.office === 'object' ? v.office?.city : null)).filter(Boolean)));
  return (
    <>
      <section className="dark hero" aria-labelledby="career-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="career-title" className="h1">
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href="#apply" className="btn btn-lime btn-lg btn-arrow">
                Подати анкету{' '}
                <span className="arr">
                  <Icon name="arrow" size={18} />
                </span>
              </a>
              {vacancies.length > 0 && (
                <a href="#vacancies" className="btn btn-ghost btn-lg">
                  Відкриті позиції
                </a>
              )}
            </div>
          </div>
          <HeroMedia media={g.heroImage} fallback={agent} fallbackAlt="Ілюстрація: робота в офісі">
            {vacancies.length > 0 && (
              <div className="hero-badge row">
                <span className="live-dot" aria-hidden="true" />
                <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  <b>
                    {vacancies.length} {plural(vacancies.length, 'відкрита вакансія', 'відкриті вакансії', 'відкритих вакансій')}
                  </b>
                  {cities.length > 0 && <span>{cities.join(' · ')}</span>}
                </span>
              </div>
            )}
          </HeroMedia>
        </div>
      </section>

      {g.benefits && g.benefits.length > 0 && (
        <section className="section" aria-labelledby="why-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Чому SPRAVA</p>
              <h2 id="why-title" className="h2">
                {g.benefitsTitle}
              </h2>
            </div>
            <div className="x-cards perks">
              {g.benefits.map((b, i) => (
                <div key={b.id ?? b.title} className={`x-card ${['dark', 'lime', 'pale'][i % 3]}-bg`}>
                  <span className="perk-ic">
                    <Icon name={BENEFIT_ICON[i % 3]} size={28} />
                  </span>
                  <b className="v-t">{b.title}</b>
                  {b.text && <span className="x-d">{b.text}</span>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {g.training && g.training.length > 0 && (
        <section className="section dark" aria-labelledby="training-title">
          <div className="wrap stack" style={{ gap: 56 }}>
            <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
              <p className="eyebrow">Навчання й розвиток</p>
              <h2 id="training-title" className="h2">
                {g.trainingTitle}
              </h2>
            </div>
            <ol className="line5 big">
              {g.training.map((t, i) => (
                <li key={t.id ?? t.title}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{t.title}</span>
                  {t.text && <span className="d">{t.text}</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}


      {officePhotos.length > 0 && (
        <section className="section" aria-labelledby="work-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="how-head">
              <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
                <p className="eyebrow">Де ви працюватимете</p>
                <h2 id="work-title" className="h2">
                  {g.officesTitle || 'Офіси у Вінниці й Києві'}
                </h2>
                {g.officesLead && <p className="lead">{g.officesLead}</p>}
              </div>
              {offices.length > 0 && (
                <ul className="work-addr">
                  {offices.map((o) => (
                    <li key={o.id}>
                      <b>{o.city}</b> {o.address}
                      {o.note ? ` · ${o.note}` : ''}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="work-grid">
              {officePhotos.map((ph, i) => (
                <div key={i} className="work-ph">
                  <Image src={ph.url} alt={ph.alt} fill sizes={i === 0 ? '(max-width: 720px) 100vw, 50vw' : '(max-width: 720px) 50vw, 25vw'} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {(lifePhotos.length > 0 || lifeVideos.length > 0) && (
        <section className="section life" aria-labelledby="life-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
              <p className="eyebrow">Життя команди</p>
              <h2 id="life-title" className="h2">
                {g.lifeTitle || 'Працюємо разом — і не лише над угодами'}
              </h2>
              {g.lifeLead && <p className="lead">{g.lifeLead}</p>}
            </div>
            {lifePhotos.length > 0 && (
              <div className="life-grid">
                {lifePhotos.map((ph, i) => (
                  <div key={i} className="life-ph">
                    <Image src={ph.url} alt={ph.alt} fill sizes="(max-width: 720px) 50vw, 33vw" />
                  </div>
                ))}
              </div>
            )}
            {lifeVideos.length > 0 && (
              <div className="life-videos">
                {lifeVideos.map((v) => (
                  <div key={v.id} className={`life-video${v.short ? ' short' : ''}`}>
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${v.id}`}
                      title="Відео з життя команди SPRAVA"
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {vacancies.length > 0 && (
        <section id="vacancies" className="section" aria-labelledby="vac-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="how-head">
              <div className="stack" style={{ gap: 16 }}>
                <p className="eyebrow">Вакансії</p>
                <h2 id="vac-title" className="h2">
                  {g.vacanciesTitle}
                </h2>
              </div>
              <p className="muted" style={{ margin: 0 }}>
                Не знайшли свою? Надішліть анкету — розглянемо.
              </p>
            </div>
            <ul className="jobs">
              {vacancies.map((v) => {
                const office = typeof v.office === 'object' ? v.office : null;
                return (
                  <li key={v.id}>
                    <a href="#apply" className="job">
                      <span className="job-t">
                        <b>{v.title}</b>
                        {v.description && <span>{v.description}</span>}
                      </span>
                      <span className="job-tags">
                        {office?.city && <span className="tag-dark">{office.city}</span>}
                        {v.format && <span>{v.format}</span>}
                      </span>
                      <span className="job-btn">
                        Відгукнутись{' '}
                        <span className="arr">
                          <Icon name="arrow" size={16} />
                        </span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section id="apply" className="wrap section" style={{ paddingTop: vacancies.length ? 0 : undefined }} aria-labelledby="apply-title">
        <div className="form-panel dark">
          <Mark className="fp-mark" />
          <div className="stack" style={{ gap: 20, flex: '1 1 340px', position: 'relative' }}>
            <p className="eyebrow">Анкета кандидата</p>
            <h2 id="apply-title" className="h2">
              {g.applyTitle}
            </h2>
            <p className="lead">
              {g.applyLead}
            </p>
          </div>
          <div className="dark-form" style={{ flex: '1.3 1 460px', minWidth: 0, position: 'relative' }}>
            <CareerForm roles={roles} cities={offices.map((o) => o.city)} />
          </div>
        </div>
      </section>
    </>
  );
}

function plural(n: number, one: string, few: string, many: string) {
  const a = n % 10;
  const b = n % 100;
  if (a === 1 && b !== 11) return one;
  if (a >= 2 && a <= 4 && (b < 12 || b > 14)) return few;
  return many;
}

/** YouTube video id from a watch, youtu.be or Shorts link. */
function youtube(url: string | null | undefined): { id: string; short: boolean } | null {
  if (!url) return null;
  const m = url.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
  return m ? { id: m[1], short: /\/shorts\//.test(url) } : null;
}
