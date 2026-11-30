import type { Metadata } from 'next';
import Image from 'next/image';
import { CareerForm } from '@/components/CareerForm';
import { Icon, Mark } from '@/components/Icon';
import { CAREER } from '@/data/pages';
import { OFFICES, SITE, phonePretty, telHref } from '@/lib/site';
import agent from '@/public/img/agent.jpg';

export const metadata: Metadata = {
  title: "Кар'єра в нерухомості",
  description: 'Вакансії SPRAVA Property Group у Вінниці та Києві: агенти з нерухомості та інші фахівці. Навчання, наставник, юрист у команді.',
  alternates: { canonical: '/kariera' },
};

export default function Career() {
  const phone = SITE.phoneCareer || SITE.phone;
  return (
    <>
      <section className="dark hero" aria-labelledby="career-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Кар&apos;єра в SPRAVA</p>
            <h1 id="career-title" className="h1" style={{ fontSize: 'clamp(40px, 4.6vw, 68px)' }}>
              Будуйте кар&apos;єру в нерухомості <span className="accent">разом з нами</span>
            </h1>
            <p className="lead">{CAREER.lead}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <a href="#vacancies" className="btn btn-lime btn-lg">
                Переглянути вакансії
              </a>
              {phone && (
                <a href={telHref(phone)} style={{ color: '#fff', fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
                  <Icon name="phone" size={18} /> {phonePretty(phone)}
                </a>
              )}
            </div>
          </div>
          <div className="hero-media">
            <Image src={agent} alt="Робочий момент в офісі SPRAVA" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} placeholder="blur" priority />
            <Mark className="hero-mark" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="why-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Чому SPRAVA</p>
            <h2 id="why-title" className="h2">
              Що ви отримуєте
            </h2>
          </div>
          <ul className="benefits">
            {CAREER.benefits.map(([t, d]) => (
              <li key={t}>
                <Mark style={{ width: 28, height: 28 }} color="var(--forest)" />
                <span className="steps-t">{t}</span>
                <span className="steps-d">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section pale" aria-labelledby="training-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Навчання й розвиток</p>
            <h2 id="training-title" className="h2">
              Від першого дня до власних угод
            </h2>
          </div>
          <ol className="steps">
            {CAREER.training.map(([t, d], i) => (
              <li key={t}>
                <span className="steps-n">0{i + 1}</span>
                <span className="steps-t">{t}</span>
                <span className="steps-d">{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="vacancies" className="section" aria-labelledby="vac-title">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Вакансії</p>
            <h2 id="vac-title" className="h2">
              Відкриті позиції
            </h2>
          </div>
          <ul className="vacancies">
            {CAREER.vacancies.map((v) => (
              <li key={v.title + v.city}>
                <span className="stack" style={{ gap: 4 }}>
                  <span className="steps-t">{v.title}</span>
                  <span className="muted">
                    {OFFICES[v.city].city} · {v.format}
                  </span>
                </span>
                <a href="#apply" className="btn btn-outline btn-sm">
                  Відгукнутися
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="apply" className="section pale" aria-labelledby="apply-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Анкета кандидата</p>
            <h2 id="apply-title" className="h2">
              Розкажіть про себе
            </h2>
            <p className="lead">
              Відповімо протягом кількох робочих днів.
              {phone && (
                <>
                  {' '}
                  Або телефонуйте напряму: <a href={telHref(phone)}>{phonePretty(phone)}</a>.
                </>
              )}
            </p>
          </div>
          <div className="form-card">
            <CareerForm />
          </div>
        </div>
      </section>
    </>
  );
}
