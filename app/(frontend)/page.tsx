import { ConsultButton } from '@/components/Consult';
import { Faq, faqJsonLd } from '@/components/Faq';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { HowWeWork } from '@/components/HowWeWork';
import { Icon, Mark } from '@/components/Icon';
import Link from 'next/link';
import ReviewsRow from '@/components/ReviewsRow';
import { getFaq, getGlobal, getReviews, getSettings, seoMetadata } from '@/lib/cms';
import team from '@/public/img/team.jpg';

export const generateMetadata = () =>
  seoMetadata('home', {
    title: 'SPRAVA Property Group — агенція нерухомості у Вінниці та Києві',
    description: 'Купівля, продаж та оренда нерухомості у Вінниці та Києві. Ексклюзивне представництво: у кожній угоді працюємо лише на вашій стороні.',
    canonical: '/',
  });

const CHIP_HREF: Record<string, string> = { Купівля: '/nerukhomist', Продаж: '/nash-pidkhid', Оренда: '/nerukhomist?deal=rent' };

export default async function Home() {
  const [h, faq, reviews, s] = await Promise.all([getGlobal('home'), getFaq(), getReviews(), getSettings()]);
  return (
    <>
      <section className="dark hero" aria-labelledby="hero-title">
        <Mark className="hero-bg-mark" />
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
                  <Link key={c.id ?? c.label} href={CHIP_HREF[c.label] ?? '/nerukhomist'} className="chip">
                    {c.label} →
                  </Link>
                ))}
              </div>
            )}
            <div style={{ marginTop: 8 }}>
              <ConsultButton className="btn btn-lime btn-lg btn-arrow">
                Безкоштовна консультація{' '}
                <span className="arr">
                  <Icon name="arrow" size={18} />
                </span>
              </ConsultButton>
            </div>
          </div>
          <HeroMedia media={h.heroImage} fallback={team} fallbackAlt="Ілюстрація: робоча зустріч в офісі">
            <div className="hero-badge">
              <b>Ексклюзивне представництво</b>
              <span>Працюємо лише на вашій стороні угоди</span>
            </div>
          </HeroMedia>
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
        <section className="section" aria-labelledby="faq-title">
          <div className="wrap two-col">
            <div className="stack" style={{ gap: 16 }}>
              {h.faqEyebrow && <p className="eyebrow">{h.faqEyebrow}</p>}
              <h2 id="faq-title" className="h2">
                {h.faqTitle}
              </h2>
              <div className="ask-card">
                <Mark className="ask-mark" />
                <b>Не знайшли відповіді?</b>
                <span>Перша консультація — безкоштовна.</span>
                <ConsultButton className="btn btn-lime btn-sm">Поставити питання</ConsultButton>
              </div>
            </div>
            <Faq items={faq} />
          </div>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(faq)) }} />
        </section>
      )}

      {reviews.length > 0 && (
        <section className="section dark" aria-labelledby="reviews-title">
          <div className="wrap stack" style={{ gap: 40 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 20 }}>
              <div className="stack" style={{ gap: 16 }}>
                <p className="eyebrow">Відгуки</p>
                <h2 id="reviews-title" className="h2">
                  {h.reviewsTitle}
                </h2>
              </div>
              {s.googleReviews && (
                <a href={s.googleReviews} target="_blank" rel="noopener" style={{ fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44, color: '#fff' }}>
                  Усі відгуки в Google <Icon name="arrow" size={18} />
                </a>
              )}
            </div>
            <ReviewsRow reviews={reviews.map((r) => ({ id: r.id, name: r.name, tag: r.tag, text: r.text }))} />
          </div>
        </section>
      )}

      <section className="wrap section" aria-label="Консультація">
        <div className="closing-panel">
          <Mark className="cp-mark" color="var(--forest)" />
          <h2 className="h2">
            {h.closingTitle} {h.closingAccent && <span style={{ display: 'block' }}>{h.closingAccent}</span>}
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
