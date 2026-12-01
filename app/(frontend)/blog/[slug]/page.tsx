import { RichText } from '@payloadcms/richtext-lexical/react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConsultButton } from '@/components/Consult';
import { Icon } from '@/components/Icon';
import { PostCard } from '@/components/PostCard';
import { dateLong, readingMinutes, toCard } from '@/lib/blog';
import { CITY_LABEL, TOPIC_LABEL, getPost, getPosts, mediaUrl, postCover } from '@/lib/cms';
import { SITE } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: 'Статтю не знайдено' };
  const image = mediaUrl(p.meta?.image, 'hero') ?? postCover(p, 'hero');
  return {
    title: p.meta?.title || p.title,
    description: p.meta?.description || p.excerpt,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: { type: 'article', title: p.meta?.title || p.title, description: p.meta?.description || p.excerpt, publishedTime: p.publishedAt, images: [image] },
  };
}

export default async function Post({ params }: Props) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const more = (await getPosts({ city: (p.city as 'all' | 'kyiv' | 'vin') ?? 'all', exclude: p.id, limit: 3 })).map(toCard);
  const cover = postCover(p, 'hero');
  const url = `${SITE.url}/blog/${p.slug}`;
  const ld = [
    {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: p.title,
      description: p.excerpt,
      datePublished: p.publishedAt,
      dateModified: p.updatedAt,
      image: cover.startsWith('http') ? cover : `${SITE.url}${cover}`,
      mainEntityOfPage: url,
      inLanguage: 'uk',
      author: { '@type': 'Organization', name: SITE.name, url: SITE.url },
      publisher: { '@type': 'Organization', name: SITE.name, url: SITE.url },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Головна', item: SITE.url },
        { '@type': 'ListItem', position: 2, name: 'Блог', item: `${SITE.url}/blog` },
        { '@type': 'ListItem', position: 3, name: p.title, item: url },
      ],
    },
  ];
  return (
    <>
      <article className="section" style={{ paddingTop: 32 }}>
        <div className="wrap stack" style={{ gap: 28 }}>
          <nav aria-label="Навігація" className="crumbs">
            <Link href="/blog">
              <Icon name="back" size={16} /> Блог
            </Link>
          </nav>
          <header className="post-head stack" style={{ gap: 16 }}>
            <p className="eyebrow">
              {[TOPIC_LABEL[p.topic ?? ''], CITY_LABEL[p.city ?? 'all']].filter(Boolean).join(' · ')}
            </p>
            <h1 className="h2">{p.title}</h1>
            <p className="muted" style={{ margin: 0, fontSize: 15 }}>
              <time dateTime={p.publishedAt}>{dateLong(p.publishedAt)}</time> · {readingMinutes(p.content)} хв читання
            </p>
          </header>
          <div className="post-cover">
            <Image src={cover} alt="" fill priority sizes="(max-width: 900px) 100vw, 860px" />
          </div>
          <div className="legal post-body">
            <p className="lead">{p.excerpt}</p>
            <RichText data={p.content} disableContainer />
          </div>
          <aside className="post-cta" aria-label="Консультація">
            <div className="stack" style={{ gap: 8 }}>
              <strong style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.03em' }}>Купуєте чи продаєте житло?</strong>
              <span>Розберемо вашу ситуацію, порахуємо витрати й підкажемо наступні кроки. Консультація безкоштовна.</span>
            </div>
            <ConsultButton className="btn btn-lime btn-lg" />
          </aside>
        </div>
      </article>
      {more.length > 0 && (
        <section className="section pale" style={{ paddingTop: 72, paddingBottom: 72 }} aria-labelledby="more-title">
          <div className="wrap stack" style={{ gap: 28 }}>
            <h2 id="more-title" className="h2" style={{ fontSize: 'clamp(26px, 2.6vw, 34px)' }}>
              Читайте також
            </h2>
            <div className="grid-cards">
              {more.map((m) => (
                <PostCard key={m.slug} p={m} />
              ))}
            </div>
          </div>
        </section>
      )}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
