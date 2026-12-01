import Link from 'next/link';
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
  return (
    <section className="section" style={{ paddingTop: 56 }} aria-labelledby="blog-title">
      <div className="wrap stack" style={{ gap: 32 }}>
        <div className="stack" style={{ gap: 16 }}>
          <p className="eyebrow">Блог</p>
          <h1 id="blog-title" className="h2">
            Про нерухомість — простою мовою
          </h1>
          <p className="lead">Ціни, податки, документи й іпотека: що варто знати, перш ніж купувати чи продавати житло у Києві та Вінниці.</p>
        </div>
        <nav className="seg" aria-label="Місто" style={{ alignSelf: 'flex-start' }}>
          {CITIES.map((c) => (
            <Link key={c.key} href={c.key === 'all' ? '/blog' : `/blog?misto=${c.key}`} aria-current={city === c.key ? 'true' : undefined} scroll={false}>
              {c.label}
            </Link>
          ))}
        </nav>
        {posts.length ? (
          <div className="grid-cards">
            {posts.map((p, i) => (
              <PostCard key={p.id} p={toCard(p)} priority={i < 3} />
            ))}
          </div>
        ) : (
          <p className="muted">Статей поки немає.</p>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </section>
  );
}
