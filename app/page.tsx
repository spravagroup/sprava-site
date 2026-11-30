import Image from 'next/image';
import { ConsultButton } from '@/components/Consult';
import { Faq, faqJsonLd } from '@/components/Faq';
import { HowWeWork } from '@/components/HowWeWork';
import { Icon, Mark } from '@/components/Icon';
import { REVIEWS } from '@/data/content';
import { SITE } from '@/lib/site';
import team from '@/public/img/team.jpg';

export default function Home() {
  return (
    <>
      <section className="dark hero" aria-labelledby="hero-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Агенція нерухомості · Вінниця і Київ</p>
            <h1 id="hero-title" className="h1">
              Ваша нерухомість — <span className="accent">наша справа.</span>
            </h1>
            <p className="lead">
              Купівля, продаж та оренда нерухомості в усіх сегментах ринку. У кожній угоді представляємо лише вашу сторону.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {['Купівля', 'Продаж', 'Оренда'].map((t) => (
                <span key={t} className="chip">
                  {t}
                </span>
              ))}
            </div>
            <div style={{ marginTop: 8 }}>
              <ConsultButton className="btn btn-lime btn-lg" />
            </div>
          </div>
          <div className="hero-media">
            <Image src={team} alt="Ілюстрація: робоча зустріч в офісі" fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} placeholder="blur" />
            <Mark className="hero-mark" />
          </div>
        </div>
      </section>

      <HowWeWork />

      <section className="section pale" aria-labelledby="faq-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Поширені питання</p>
            <h2 id="faq-title" className="h2">
              Відповідаємо до того, як ви спитаєте
            </h2>
          </div>
          <Faq />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd()) }} />
      </section>

      {REVIEWS.length > 0 && (
        <section className="section" aria-labelledby="reviews-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
              <div className="stack" style={{ gap: 16 }}>
                <p className="eyebrow">Відгуки</p>
                <h2 id="reviews-title" className="h2">
                  Що кажуть клієнти
                </h2>
              </div>
              {SITE.googleReviews && (
                <a href={SITE.googleReviews} target="_blank" rel="noopener" style={{ fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
                  Усі відгуки в Google <Icon name="arrow" size={18} />
                </a>
              )}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
              {REVIEWS.map((r) => (
                <figure key={r.name + r.text.slice(0, 20)} className="review" style={{ margin: 0 }}>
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
            Знаємо свою справу. <span className="accent">Доводимо до результату.</span>
          </h2>
          <ConsultButton className="btn btn-lime btn-lg" />
        </div>
      </section>
    </>
  );
}
