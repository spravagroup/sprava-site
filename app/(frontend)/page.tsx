import { ConsultButton } from '@/components/Consult';
import { Faq, faqJsonLd } from '@/components/Faq';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { HowWeWork } from '@/components/HowWeWork';
import { Icon } from '@/components/Icon';
import { getFaq, getGlobal, getReviews, getSettings, seoMetadata } from '@/lib/cms';
import team from '@/public/img/team.jpg';

export const generateMetadata = () =>
  seoMetadata('home', {
    title: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві',
    description: 'Купівля, продаж та оренда нерухомості у Вінниці та Києві. Ексклюзивне представництво: у кожній угоді працюємо лише на вашій стороні.',
    canonical: '/',
  });

export default async function Home() {
  const [h, faq, reviews, s] = await Promise.all([getGlobal('home'), getFaq(), getReviews(), getSettings()]);
  return (
    <>
      <section className="dark hero" aria-labelledby="hero-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            {h.eyebrow && <p className="eyebrow">{h.eyebrow}</p>}
            <h1 id="hero-title" className="h1">
              <Accent title={h.title} accent={h.accent} />
            </h1>
            {h.lead && <p className="lead">{h.lead}</p>}
            {h.chips && h.chips.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {h.chips.map((c) => (
                  <span key={c.id ?? c.label} className="chip">
                    {c.label}
                  </span>
                ))}
              </div>
            )}
            <div style={{ marginTop: 8 }}>
              <ConsultButton className="btn btn-lime btn-lg" />
            </div>
          </div>
          <HeroMedia media={h.heroImage} fallback={team} fallbackAlt="Ілюстрація: робоча зустріч в офісі" />
        </div>
      </section>

      <HowWeWork
        data={{
          eyebrow: h.howEyebrow,
          sell: { title: h.sellTitle ?? '', steps: h.sellSteps ?? [] },
          buy: { title: h.buyTitle ?? '', steps: h.buySteps ?? [] },
        }}
      />

      {faq.length > 0 && (
        <section className="section pale" aria-labelledby="faq-title">
          <div className="wrap two-col">
            <div className="stack" style={{ gap: 16 }}>
              {h.faqEyebrow && <p className="eyebrow">{h.faqEyebrow}</p>}
              <h2 id="faq-title" className="h2">
                {h.faqTitle}
              </h2>
            </div>
            <Faq items={faq} />
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq)) }} />
        </section>
      )}

      {reviews.length > 0 && (
        <section className="section" aria-labelledby="reviews-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
              <div className="stack" style={{ gap: 16 }}>
                <p className="eyebrow">Відгуки</p>
                <h2 id="reviews-title" className="h2">
                  {h.reviewsTitle}
                </h2>
              </div>
              {s.googleReviews && (
                <a href={s.googleReviews} target="_blank" rel="noopener" style={{ fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
                  Усі відгуки в Google <Icon name="arrow" size={18} />
                </a>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {reviews.map((r) => (
                <figure key={r.id} className="review" style={{ margin: 0 }}>
                  <span style={{ display: 'flex', gap: 2, color: 'var(--forest)' }} aria-label="Оцінка 5 з 5">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Icon key={i} name="star" size={18} fill />
                    ))}
                  </span>
                  <blockquote style={{ margin: 0, fontSize: 17, lineHeight: 1.6, color: 'var(--body)', flexGrow: 1 }}>{r.text}</blockquote>
                  <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, color: 'var(--muted)' }}>
                    <span style={{ fontWeight: 500, color: 'var(--graphite)' }}>{r.name}</span>
                    <span>{r.tag}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="dark" aria-label="Консультація">
        <div className="wrap closing">
          <h2 className="h2" style={{ maxWidth: 720, fontSize: 'clamp(32px, 3.6vw, 52px)' }}>
            <Accent title={h.closingTitle} accent={h.closingAccent} />
          </h2>
          <ConsultButton className="btn btn-lime btn-lg" />
        </div>
      </section>
    </>
  );
}
