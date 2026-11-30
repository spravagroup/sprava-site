import type { Metadata } from 'next';
import Image from 'next/image';
import { ConsultButton } from '@/components/Consult';
import { ExclusiveForm } from '@/components/ExclusiveForm';
import { Icon, Mark } from '@/components/Icon';
import { EXCLUSIVE } from '@/data/pages';
import meeting from '@/public/img/meeting.jpg';

export const metadata: Metadata = {
  title: 'Ексклюзивне представництво',
  description: 'У кожній угоді SPRAVA представляє лише одну сторону — вашу. Як працює ексклюзивне представництво і що отримує продавець.',
  alternates: { canonical: '/nash-pidkhid' },
};

export default function Exclusive() {
  return (
    <>
      <section className="dark hero" aria-labelledby="excl-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Наш підхід</p>
            <h1 id="excl-title" className="h1">
              Ексклюзивне <span className="accent">представництво</span>
            </h1>
            <p className="lead">{EXCLUSIVE.lead}</p>
            <div>
              <ConsultButton className="btn btn-lime btn-lg">Обговорити співпрацю</ConsultButton>
            </div>
          </div>
          <div className="hero-media">
            <Image src={meeting} alt="Зустріч агента SPRAVA з клієнтом" fill sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} placeholder="blur" priority />
            <Mark className="hero-mark" />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="cmp-title">
        <div className="wrap excl-grid">
          <div className="stack" style={{ gap: 24, minWidth: 0 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Порівняння</p>
              <h2 id="cmp-title" className="h2">
                Посередник чи ваш представник
              </h2>
              <p className="lead">У кожній угоді ми представляємо лише одну сторону — вашу, і працюємо на найкращі умови саме для вас.</p>
            </div>
            <div className="cmp" role="table" aria-label="Посередник і представник: порівняння">
              <div role="row" className="cmp-head">
                <span role="columnheader">
                  <span className="sr-only">Критерій</span>
                </span>
                <span role="columnheader">Посередник між сторонами</span>
                <span role="columnheader">SPRAVA — ваш представник</span>
              </div>
              {EXCLUSIVE.compare.map(([k, a, b]) => (
                <div role="row" key={k}>
                  <span role="rowheader" className="muted">
                    {k}
                  </span>
                  <span role="cell">{a}</span>
                  <span role="cell" className="cmp-us">
                    <Icon name="check" size={18} /> {b}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <ExclusiveForm />
        </div>
      </section>

      <section className="lime-band" aria-labelledby="seller-title">
        <div className="wrap section stack" style={{ gap: 40, paddingTop: 72, paddingBottom: 72 }}>
          <h2 id="seller-title" className="h2" style={{ fontSize: 'clamp(26px, 2.6vw, 36px)' }}>
            Продаєте з нами в ексклюзиві — отримуєте:
          </h2>
          <ul className="band">
            {EXCLUSIVE.seller.map(([t, d]) => (
              <li key={t}>
                <Mark style={{ width: 28, height: 28 }} color="var(--forest)" />
                <span className="band-t">{t}</span>
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
