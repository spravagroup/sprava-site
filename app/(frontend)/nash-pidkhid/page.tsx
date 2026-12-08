import Image from 'next/image';
import { ConsultButton } from '@/components/Consult';
import { ExclusiveForm } from '@/components/ExclusiveForm';
import { Faq, faqJsonLd } from '@/components/Faq';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import { getFaq, getGlobal, seoMetadata } from '@/lib/cms';
import meeting from '@/public/img/meeting.jpg';

export const generateMetadata = () =>
  seoMetadata('exclusive', {
    title: 'Ексклюзивне представництво',
    description: 'У кожній угоді SPRAVA представляє лише одну сторону — вашу. Як працює ексклюзивне представництво і що отримує продавець.',
    canonical: '/nash-pidkhid',
  });

// TODO(agency): placeholder figures for the redesign preview — replace with the agency's real terms, cases and review before going live.
const PAINS = [
  { big: '5 × ?', t: '5 рієлторів — 5 різних цін', d: 'Об’єкт висить на порталах у різних описах і за різною ціною. Покупець бачить хаос і сумнівається.' },
  { big: '0', t: 'Ніхто не відповідає за результат', d: 'Агенти не вкладаються в рекламу й фото: їм невідомо, хто врешті продасть.' },
  { big: '−10%', t: 'Покупці тиснуть на ціну', d: 'Що довше об’єкт «висить» скрізь, то сильніше торг. Знижувати доводиться вам.' },
];
const TERMS = [
  { label: 'Ваш агент', big: 'Один', d: 'Одна ціна й один опис на всіх майданчиках.', tone: 'dark' },
  { label: 'Звіт', big: 'Щотижня', d: 'Покупці, покази й відгуки — без нагадувань.', tone: 'pale' },
  { label: 'Маркетинг', big: 'На нас', d: 'Фото, відео й реклама об’єкта — робимо ми.', tone: 'lime' },
];
// Cases and the seller review are placeholders: keep them off until the agency sends real ones.
const SHOW_CASES = false;
const CASES = [
  { img: '/img/cases/case1.jpg', big: '34 дні', d: '2 кімн., Замостя · 98% від стартової ціни' },
  { img: '/img/cases/case2.jpg', big: '52 дні', d: 'Будинок, Вінниця · 96% від стартової ціни' },
  { img: '/img/cases/case3.jpg', big: '21 день', d: '2 кімн., Київ · 100% від стартової ціни' },
];
const SELLER_REVIEW = {
  text: 'До SPRAVA квартира пів року висіла в трьох агентствах. Після ексклюзиву — нові фото, одна ціна, і за місяць ми підписали угоду.',
  name: 'Олена К.',
  tag: 'Продаж квартири · Вінниця',
};
const FAQ_KEYS = ['ексклюзивне', 'оплачує', 'договір', 'часу займає продаж'];

export default async function Exclusive() {
  const [g, allFaq] = await Promise.all([getGlobal('exclusive'), getFaq()]);
  const faq = FAQ_KEYS.map((k) => allFaq.find((f) => f.q.toLowerCase().includes(k))).filter((f): f is { q: string; a: string } => !!f);
  return (
    <>
      <section className="dark hero" aria-labelledby="excl-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="excl-title" className="h1">
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a href="#form" className="btn btn-lime btn-lg btn-arrow">
                Отримати оцінку{' '}
                <span className="arr">
                  <Icon name="arrow" size={18} />
                </span>
              </a>
              <ConsultButton className="btn btn-ghost btn-lg">{g.ctaLabel || 'Обговорити співпрацю'}</ConsultButton>
            </div>
          </div>
          <HeroMedia media={g.heroImage} fallback={meeting} fallbackAlt="Ілюстрація: зустріч з клієнтом" alt>
            <div className="hero-badge trio" aria-label="Один агент, одна сторона, один договір">
              <span>
                <b>1</b>
                <span>агент</span>
              </span>
              <span>
                <b>1</b>
                <span>сторона</span>
              </span>
              <span>
                <b>1</b>
                <span>договір</span>
              </span>
            </div>
          </HeroMedia>
        </div>
      </section>

      <section className="section" aria-labelledby="pain-title">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
            <p className="eyebrow">Знайома ситуація?</p>
            <h2 id="pain-title" className="h2">
              Чому без ексклюзиву продаж затягується
            </h2>
          </div>
          <div className="x-cards">
            {PAINS.map((p) => (
              <div key={p.t} className="x-card pale-bg">
                <b className="x-big">{p.big}</b>
                <b className="x-t">{p.t}</b>
                <span className="x-d">{p.d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {g.compare && g.compare.length > 0 && (
        <section className="section pale" aria-labelledby="cmp-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
              <p className="eyebrow">Порівняння</p>
              <h2 id="cmp-title" className="h2">
                {g.compareTitle}
              </h2>
            </div>
            <div className="vs">
              <div className="vs-card">
                <span className="vs-k">Звичайна схема</span>
                <b className="vs-t">{g.colThem}</b>
                {g.compare.map((r) => (
                  <div key={r.id ?? r.criterion} className="vs-row">
                    <span>{r.criterion}</span>
                    <span>— {r.them}</span>
                  </div>
                ))}
              </div>
              <div className="vs-card us">
                <Mark className="vs-mark" color="var(--forest)" />
                <span className="vs-k">З SPRAVA</span>
                <b className="vs-t">{g.colUs}</b>
                {g.compare.map((r) => (
                  <div key={r.id ?? r.criterion} className="vs-row">
                    <span>{r.criterion}</span>
                    <span>
                      <Icon name="check" size={16} /> {r.us}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {g.seller && g.seller.length > 0 && (
        <section className="section dark" aria-labelledby="seller-title">
          <div className="wrap stack" style={{ gap: 48 }}>
            <div className="stack" style={{ gap: 16, maxWidth: 760 }}>
              <p className="eyebrow">Що ви отримуєте</p>
              <h2 id="seller-title" className="h2">
                {g.sellerTitle}
              </h2>
            </div>
            <ol className="line5">
              {g.seller.map((x, i) => (
                <li key={x.id ?? x.title}>
                  <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{x.title}</span>
                  {x.text && <span className="d">{x.text}</span>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="section" aria-labelledby="terms-title">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div className="how-head">
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Умови договору</p>
              <h2 id="terms-title" className="h2">
                Усе прозоро — до підпису
              </h2>
            </div>
            <p className="muted" style={{ margin: 0, maxWidth: 340 }}>
              Усі умови фіксуємо в договорі ще до старту.
            </p>
          </div>
          <div className="x-cards">
            {TERMS.map((t) => (
              <div key={t.label} className={`x-card ${t.tone}-bg`}>
                <span className="x-k">{t.label}</span>
                <b className="x-big xl">{t.big}</b>
                <span className="x-d">{t.d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {SHOW_CASES && (
      <section className="section pale" aria-labelledby="cases-title">
        <div className="wrap stack" style={{ gap: 48 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Результати</p>
            <h2 id="cases-title" className="h2">
              Продали в ексклюзиві
            </h2>
          </div>
          <div className="cases">
            <div className="cases-grid">
              {CASES.map((c) => (
                <div key={c.big} className="case">
                  <span className="case-img">
                    <Image src={c.img} alt="" fill sizes="(max-width: 720px) 100vw, 25vw" style={{ objectFit: 'cover' }} />
                  </span>
                  <span className="case-b">
                    <b>{c.big}</b>
                    <span>{c.d}</span>
                  </span>
                </div>
              ))}
            </div>
            <figure className="dark case-review">
              <span className="case-q">
                <span>“</span>
                <span aria-label="Оцінка 5 з 5">★★★★★</span>
              </span>
              <blockquote>{SELLER_REVIEW.text}</blockquote>
              <figcaption>
                <b>{SELLER_REVIEW.name}</b>
                <span>{SELLER_REVIEW.tag}</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      )}

      <section id="form" className="wrap section" aria-labelledby="form-title">
        <div className="form-panel dark">
          <Mark className="fp-mark" />
          <div className="stack" style={{ gap: 16, flex: '1 1 340px', position: 'relative' }}>
            <h2 id="form-title" className="h2">
              Обговоримо вашу задачу
            </h2>
            <p className="lead">Зателефонуємо протягом робочого дня. Консультація безкоштовна.</p>
          </div>
          <div style={{ flex: '1 1 420px', minWidth: 0, position: 'relative' }}>
            <ExclusiveForm goals={(g.goals ?? []).map((x) => ({ key: x.key, label: x.label, title: x.title, button: x.button }))} />
          </div>
        </div>
      </section>

      {faq.length > 0 && (
        <section className="wrap" style={{ paddingBottom: 112 }} aria-labelledby="xfaq-title">
          <div className="two-col">
            <h2 id="xfaq-title" className="h2">
              Питання про ексклюзив
            </h2>
            <Faq items={faq} />
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq)) }} />
        </section>
      )}
    </>
  );
}
