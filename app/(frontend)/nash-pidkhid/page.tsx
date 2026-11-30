import { ConsultButton } from '@/components/Consult';
import { ExclusiveForm } from '@/components/ExclusiveForm';
import { Accent, HeroMedia } from '@/components/HeroMedia';
import { Icon, Mark } from '@/components/Icon';
import { getGlobal, seoMetadata } from '@/lib/cms';
import meeting from '@/public/img/meeting.jpg';

export const generateMetadata = () =>
  seoMetadata('exclusive', {
    title: 'Ексклюзивне представництво',
    description: 'У кожній угоді SPRAVA представляє лише одну сторону — вашу. Як працює ексклюзивне представництво і що отримує продавець.',
    canonical: '/nash-pidkhid',
  });

export default async function Exclusive() {
  const g = await getGlobal('exclusive');
  return (
    <>
      <section className="dark hero" aria-labelledby="excl-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            {g.eyebrow && <p className="eyebrow">{g.eyebrow}</p>}
            <h1 id="excl-title" className="h1">
              <Accent title={g.title} accent={g.accent} />
            </h1>
            {g.lead && <p className="lead">{g.lead}</p>}
            <div>
              <ConsultButton className="btn btn-lime btn-lg">{g.ctaLabel || 'Безкоштовна консультація'}</ConsultButton>
            </div>
          </div>
          <HeroMedia media={g.heroImage} fallback={meeting} fallbackAlt="Ілюстрація: зустріч з клієнтом" />
        </div>
      </section>

      <section className="section" aria-labelledby="cmp-title">
        <div className="wrap excl-grid">
          <div className="stack" style={{ gap: 24, minWidth: 0 }}>
            <div className="stack" style={{ gap: 16 }}>
              <p className="eyebrow">Порівняння</p>
              <h2 id="cmp-title" className="h2">
                {g.compareTitle}
              </h2>
              {g.compareLead && <p className="lead">{g.compareLead}</p>}
            </div>
            {g.compare && g.compare.length > 0 && (
              <div className="cmp" role="table" aria-label={g.compareTitle ?? 'Порівняння'}>
                <div role="row" className="cmp-head">
                  <span role="columnheader">
                    <span className="sr-only">Критерій</span>
                  </span>
                  <span role="columnheader">{g.colThem}</span>
                  <span role="columnheader">{g.colUs}</span>
                </div>
                {g.compare.map((r) => (
                  <div role="row" key={r.id ?? r.criterion}>
                    <span role="rowheader" className="muted">
                      {r.criterion}
                    </span>
                    <span role="cell">{r.them}</span>
                    <span role="cell" className="cmp-us">
                      <Icon name="check" size={18} /> {r.us}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <ExclusiveForm goals={(g.goals ?? []).map((x) => ({ key: x.key, label: x.label, title: x.title, button: x.button }))} />
        </div>
      </section>

      {g.seller && g.seller.length > 0 && (
        <section className="lime-band" aria-labelledby="seller-title">
          <div className="wrap section stack" style={{ gap: 40, paddingTop: 72, paddingBottom: 72 }}>
            <h2 id="seller-title" className="h2" style={{ fontSize: 'clamp(26px, 2.6vw, 36px)' }}>
              {g.sellerTitle}
            </h2>
            <ul className="band">
              {g.seller.map((x) => (
                <li key={x.id ?? x.title}>
                  <Mark style={{ width: 28, height: 28 }} color="var(--forest)" />
                  <span className="band-t">{x.title}</span>
                  {x.text && <span>{x.text}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
