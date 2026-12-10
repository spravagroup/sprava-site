import { RichText } from '@payloadcms/richtext-lexical/react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConsultButton } from '@/components/Consult';
import { Icon, Mark } from '@/components/Icon';
import { ShareButton } from '@/components/ObjectActions';
import { PostCard } from '@/components/PostCard';
import { dateLong, headingId, nodeText, outline, readingMinutes, toCard } from '@/lib/blog';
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
  const toc = outline(p.content);
  return (
    <>
      <section className="dark post-hero" aria-labelledby="post-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap stack post-hero-in">
          <nav aria-label="Навігація" className="crumbs">
            <Link href="/blog">
              <Icon name="back" size={16} /> Блог
            </Link>
            {p.city && p.city !== 'all' && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/blog?misto=${p.city}`}>{CITY_LABEL[p.city]}</Link>
              </>
            )}
          </nav>
          <p className="eyebrow">{[TOPIC_LABEL[p.topic ?? ''], CITY_LABEL[p.city ?? 'all']].filter(Boolean).join(' · ')}</p>
          <h1 id="post-title" className="post-title">
            {p.title}
          </h1>
          <p className="post-meta">
            <span>
              <Icon name="clock" size={16} /> {readingMinutes(p.content)} хв читання
            </span>
            <time dateTime={p.publishedAt}>{dateLong(p.publishedAt)}</time>
          </p>
        </div>
      </section>

      <article className="post-wrap">
        <div className="wrap stack" style={{ gap: 56 }}>
          <div className="post-cover">
            <Image src={cover} alt="" fill priority sizes="(max-width: 1280px) 100vw, 1216px" />
          </div>
          <div className="post-grid">
            <aside className="post-aside">
              {toc.length > 1 && (
                <details className="post-toc" open>
                  <summary>Зміст</summary>
                  <ol>
                    {toc.map((h) => (
                      <li key={h.id}>
                        <a href={`#${h.id}`}>{h.text}</a>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
              <ShareButton title={p.title} className="btn btn-outline btn-sm" />
            </aside>
            <div className="legal post-body">
              <p className="lead">{p.excerpt}</p>
              <RichText
                data={p.content}
                disableContainer
                converters={({ defaultConverters }) => ({
                  ...defaultConverters,
                  heading: ({ node, nodesToJSX }) => {
                    const Tag = (['h2', 'h3', 'h4'].includes(node.tag) ? node.tag : 'h2') as 'h2' | 'h3' | 'h4';
                    return <Tag id={Tag === 'h2' ? headingId(nodeText(node)) : undefined}>{nodesToJSX({ nodes: node.children })}</Tag>;
                  },
                })}
              />
            </div>
          </div>
          <aside className="closing-panel post-closing" aria-label="Консультація">
            <Mark className="cp-mark" color="var(--forest)" />
            <div className="stack" style={{ gap: 14, position: 'relative', maxWidth: 640 }}>
              <h2 className="h2">Купуєте чи продаєте житло?</h2>
              <p style={{ margin: 0, fontSize: 18, lineHeight: 1.5 }}>Розберемо вашу ситуацію, порахуємо витрати й підкажемо наступні кроки. Консультація безкоштовна.</p>
            </div>
            <ConsultButton className="btn btn-primary btn-lg btn-arrow">
              Отримати консультацію{' '}
              <span className="arr">
                <Icon name="arrow" size={18} />
              </span>
            </ConsultButton>
          </aside>
        </div>
      </article>
      {more.length > 0 && (
        <section className="section pale" aria-labelledby="more-title">
          <div className="wrap stack" style={{ gap: 32 }}>
            <div className="how-head">
              <div className="stack" style={{ gap: 14 }}>
                <p className="eyebrow">Блог</p>
                <h2 id="more-title" className="h2">
                  Читайте також
                </h2>
              </div>
              <Link href="/blog" className="btn btn-outline">
                Усі статті <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="grid-cards grid-3">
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
