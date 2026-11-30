import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ConsultButton } from '@/components/Consult';
import { Icon, Mark } from '@/components/Icon';
import { ABOUT, TEAM } from '@/data/pages';
import { OFFICES } from '@/lib/site';
import team from '@/public/img/team.jpg';

export const metadata: Metadata = {
  title: 'Про нас',
  description: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві. Місія, цінності, команда і підхід: ексклюзивне представництво інтересів клієнта.',
  alternates: { canonical: '/pro-nas' },
};

export default function About() {
  return (
    <>
      <section className="dark hero" aria-labelledby="about-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Про SPRAVA</p>
            <h1 id="about-title" className="h1" style={{ fontSize: 'clamp(40px, 4.6vw, 68px)' }}>
              Нерухомість — наша справа. <span className="accent">Ваші інтереси — наш пріоритет.</span>
            </h1>
            <p className="lead">
              Агенція нерухомості з офісами у Вінниці та Києві. Купівля, продаж та оренда в усіх сегментах ринку — з представництвом лише вашої сторони.
            </p>
          </div>
          <div className="hero-media">
            <Image src={team} alt="Ілюстрація: робоча зустріч в офісі" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} placeholder="blur" priority />
            <Mark className="hero-mark" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="mission-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Місія</p>
            <h2 id="mission-title" className="h2">
              Навіщо ми це робимо
            </h2>
          </div>
          <div className="stack" style={{ gap: 20 }}>
            <p style={{ margin: 0, fontSize: 'clamp(22px, 2vw, 28px)', lineHeight: 1.35, letterSpacing: '-0.03em', color: 'var(--forest)' }}>{ABOUT.mission[0]}</p>
            <p className="lead">{ABOUT.mission[1]}</p>
          </div>
        </div>
      </section>

      <section className="section pale" aria-labelledby="values-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Цінності</p>
            <h2 id="values-title" className="h2">
              На чому тримається кожна угода
            </h2>
          </div>
          <ul className="tiles">
            {ABOUT.values.map(([t, d], i) => (
              <li key={t} className={i === 0 || i === 3 ? 'tile-dark' : 'tile-lime'}>
                <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span className="tile-n">0{i + 1}</span>
                  <Mark style={{ width: 32, height: 32 }} color={i === 0 || i === 3 ? 'var(--lime)' : 'var(--forest)'} />
                </span>
                <span className="tile-t">{t}</span>
                <span className="tile-d">{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="approach-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Наш підхід</p>
            <h2 id="approach-title" className="h2">
              Ексклюзивне представництво
            </h2>
          </div>
          <div className="stack" style={{ gap: 16, alignItems: 'flex-start' }}>
            {ABOUT.approach.map((p) => (
              <p key={p.slice(0, 20)} className="lead" style={{ maxWidth: 760 }}>
                {p}
              </p>
            ))}
            <p style={{ margin: '8px 0 0', fontSize: 22, fontWeight: 500, letterSpacing: '-0.03em', color: 'var(--forest)' }}>Знаємо свою справу. Доводимо до результату.</p>
            <Link href="/nash-pidkhid" className="btn btn-outline" style={{ marginTop: 8 }}>
              Як це працює <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>

      {TEAM.length > 0 && (
        <section className="section pale" aria-labelledby="team-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Команда</p>
              <h2 id="team-title" className="h2">
                Люди, які ведуть ваші угоди
              </h2>
            </div>
            <ul className="grid-cards" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
              {TEAM.map((m, i) => (
                <li key={m.name + i} className="card card-static">
                  <span className="card-img team-ph" style={{ aspectRatio: '4 / 5' }}>
                    {m.photo ? <Image src={m.photo} alt={m.name} fill sizes="300px" /> : <Icon name="user" size={56} stroke={1.5} />}
                  </span>
                  <span className="card-body">
                    <span className="card-title" style={{ fontSize: 18 }}>
                      {m.name}
                    </span>
                    <span className="card-meta">
                      {m.role} · {OFFICES[m.city].city}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="cities-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Де ми працюємо</p>
            <h2 id="cities-title" className="h2">
              Два міста — один стандарт
            </h2>
          </div>
          <div className="cities">
            {(['vin', 'kyiv'] as const).map((k) => (
              <div key={k} className="city">
                <span className="eyebrow">Офіс</span>
                <span className="city-n">{OFFICES[k].city}</span>
                <span>
                  {OFFICES[k].address}
                  {OFFICES[k].note ? ` (${OFFICES[k].note})` : ''}
                </span>
                <a href={OFFICES[k].map} target="_blank" rel="noopener" className="city-link">
                  Як дістатися <Icon name="arrow" size={16} />
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dark" aria-label="Консультація">
        <div className="wrap closing">
          <h2 className="h2" style={{ maxWidth: 720, fontSize: 'clamp(32px, 3.6vw, 52px)' }}>
            Розкажіть про свою задачу — <span className="accent">решту візьмемо на себе.</span>
          </h2>
          <ConsultButton className="btn btn-lime btn-lg" />
        </div>
      </section>
    </>
  );
}
