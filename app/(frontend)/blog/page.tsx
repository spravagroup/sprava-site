import Image from 'next/image';
import Link from 'next/link';
import { ConsultButton } from '@/components/Consult';
import { Icon, Mark } from '@/components/Icon';
import { PostCard } from '@/components/PostCard';
import { toCard } from '@/lib/blog';
import { getPosts, type PostCity } from '@/lib/cms';
import { SITE } from '@/lib/site';

export const metadata = {
  title: 'Блог про нерухомість у Києві та Вінниці',
  description: 'Ціни на квартири, податки, перевірка документів, єОселя — практичні статті від SPRAVA Property Group для покупців і продавців у Києві та Вінниці.',
  alternates: { canonical: '/blog' },
};

const CITIES: { key: PostCity; label: string }[] = [
  { key: 'all', label: 'Усі' },
  { key: 'kyiv', label: 'Київ' },
  { key: 'vin', label: 'Вінниця' },
];

export default async function Blog({ searchParams }: { searchParams: Promise<{ misto?: string }> }) {
  const { misto } = await searchParams;
  const city: PostCity = misto === 'kyiv' || misto === 'vin' ? misto : 'all';
  const posts = await getPosts({ city });
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: `Блог ${SITE.name}`,
    url: `${SITE.url}/blog`,
    blogPost: posts.slice(0, 20).map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE.url}/blog/${p.slug}`, datePublished: p.publishedAt })),
  };
  const [first, ...rest] = posts;
  const lead = first ? toCard(first) : null;
  return (
    <>
      <section className="dark cat-hero blog-hero" aria-labelledby="blog-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap stack" style={{ gap: 28, position: 'relative' }}>
          <div className="cat-head">
            <div className="stack" style={{ gap: 18, maxWidth: 820 }}>
              <p className="eyebrow">Блог</p>
              <h1 id="blog-title" className="h1">
                Про нерухомість — <span className="accent">простою мовою</span>
              </h1>
              <p className="lead">Ціни, податки, документи й іпотека: що варто знати, перш ніж купувати чи продавати житло у Києві та Вінниці.</p>
            </div>
            <p className="cat-count">
              <b>{posts.length}</b>
              <span>
                {posts.length % 10 === 1 && posts.length % 100 !== 11 ? 'стаття' : posts.length % 10 >= 2 && posts.length % 10 <= 4 && (posts.length % 100 < 12 || posts.length % 100 > 14) ? 'статті' : 'статей'}
                <br />
                від агентів SPRAVA
              </span>
            </p>
          </div>
          <nav className="seg seg-dark" aria-label="Місто" style={{ alignSelf: 'flex-start' }}>
            {CITIES.map((c) => (
              <Link key={c.key} href={c.key === 'all' ? '/blog' : `/blog?misto=${c.key}`} aria-current={city === c.key ? 'true' : undefined} scroll={false}>
                {c.label}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="section cat-results" aria-label="Статті">
        <div className="wrap stack" style={{ gap: 32 }}>
          {lead ? (
            <>
              <Link href={`/blog/${lead.slug}`} className="post-feature">
                <span className="post-feature-img">
                  <Image src={lead.cover} alt="" fill priority sizes="(max-width: 900px) 100vw, 60vw" />
                </span>
                <span className="post-feature-body">
                  <span className="obj-tag">{lead.label}</span>
                  <span className="post-feature-title">{lead.title}</span>
                  <span className="post-feature-ex">{lead.excerpt}</span>
                  <span className="post-feature-foot">
                    <span>{lead.date}</span>
                    <span className="arr">
                      <Icon name="arrow" size={18} />
                    </span>
                  </span>
                </span>
              </Link>
              {rest.length > 0 && (
                <div className="grid-cards grid-3">
                  {rest.map((p, i) => (
                    <PostCard key={p.id} p={toCard(p)} priority={i < 3} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="muted">Статей поки немає.</p>
          )}
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 0 }} aria-label="Консультація">
        <div className="closing-panel">
          <Mark className="cp-mark" color="var(--forest)" />
          <h2 className="h2">
            Не знайшли відповідь?
            <span style={{ display: 'block' }}>Запитайте агента.</span>
          </h2>
          <ConsultButton className="btn btn-primary btn-lg btn-arrow">
            Поставити питання{' '}
            <span className="arr">
              <Icon name="arrow" size={18} />
            </span>
          </ConsultButton>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
