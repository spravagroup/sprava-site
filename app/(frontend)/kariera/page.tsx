import { CareerForm } from '@/components/CareerForm';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import { getGlobal, getOffices, getSettings, getVacancies, seoMetadata } from '@/lib/cms';
import { phonePretty, telHref } from '@/lib/site';
import agent from '@/public/img/agent.jpg';

export const generateMetadata = () =>
  seoMetadata('career', {
    title: "Кар'єра в нерухомості",
    description: 'Вакансії SPRAVA Property Group у Вінниці та Києві: агенти з нерухомості та інші фахівці. Навчання, наставник, юрист у команді.',
    canonical: '/kariera',
  });

export default async function Career() {
  const [g, vacancies, offices, s] = await Promise.all([getGlobal('career'), getVacancies(), getOffices(), getSettings()]);
  const phone = s.phoneCareer || s.phone;
  const roles = Array.from(new Set(vacancies.map((v) => v.title)));
  return (
    <>
      <section className="dark hero" aria-labelledby="career-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="career-title" className="h1" style={{ fontSize: 'clamp(40px, 4.6vw, 68px)' }}>
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <a href={vacancies.length ? '#vacancies' : '#apply'} className="btn btn-lime btn-lg">
                {vacancies.length ? 'Переглянути вакансії' : 'Заповнити анкету'}
              </a>
              {phone && (
                <a href={telHref(phone)} data-track="phone" style={{ color: '#fff', fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
                  <Icon name="phone" size={18} /> {phonePretty(phone)}
                </a>
              )}
            </div>
          </div>
          <HeroMedia media={g.heroImage} fallback={agent} fallbackAlt="Ілюстрація: робота в офісі" />
        </div>
      </section>

      {g.benefits && g.benefits.length > 0 && (
        <section className="section" aria-labelledby="why-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Чому SPRAVA</p>
              <h2 id="why-title" className="h2">
                {g.benefitsTitle}
              </h2>
            </div>
            <ul className="benefits">
              {g.benefits.map((b) => (
                <li key={b.id ?? b.title}>
                  <Mark style={{ width: 28, height: 28 }} color="var(--forest)" />
                  <span className="steps-t">{b.title}</span>
                  {b.text && <span className="steps-d">{b.text}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {g.training && g.training.length > 0 && (
        <section className="section pale" aria-labelledby="training-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Навчання й розвиток</p>
              <h2 id="training-title" className="h2">
                {g.trainingTitle}
              </h2>
            </div>
            <ol className="steps">
              {g.training.map((t, i) => (
                <li key={t.id ?? t.title}>
                  <span className="steps-n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="steps-t">{t.title}</span>
                  {t.text && <span className="steps-d">{t.text}</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {vacancies.length > 0 && (
        <section id="vacancies" className="section" aria-labelledby="vac-title">
          <div className="wrap stack" style={{ gap: 32 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Вакансії</p>
              <h2 id="vac-title" className="h2">
                {g.vacanciesTitle}
              </h2>
            </div>
            <ul className="vacancies">
              {vacancies.map((v) => {
                const office = typeof v.office === 'object' ? v.office : null;
                return (
                  <li key={v.id}>
                    <span className="stack" style={{ gap: 4 }}>
                      <span className="steps-t">{v.title}</span>
                      <span className="muted">{[office?.city, v.format].filter(Boolean).join(' · ')}</span>
                      {v.description && <span className="steps-d" style={{ maxWidth: 720, marginTop: 4 }}>{v.description}</span>}
                    </span>
                    <a href="#apply" className="btn btn-outline btn-sm">
                      Відгукнутися
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section id="apply" className="section pale" aria-labelledby="apply-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Анкета кандидата</p>
            <h2 id="apply-title" className="h2">
              {g.applyTitle}
            </h2>
            <p className="lead">
              {g.applyLead}
              {phone && (
                <>
                  {' '}
                  Або телефонуйте напряму: <a href={telHref(phone)}>{phonePretty(phone)}</a>.
                </>
              )}
            </p>
          </div>
          <div className="form-card">
            <CareerForm roles={roles} cities={offices.map((o) => o.city)} />
          </div>
        </div>
      </section>
    </>
  );
}
