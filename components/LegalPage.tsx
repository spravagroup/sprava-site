import { RichText } from '@payloadcms/richtext-lexical/react';
import { notFound } from 'next/navigation';
import { getLegalPage } from '@/lib/cms';

/** Legal documents are edited in the admin («Юридичні сторінки»). */
export async function LegalPage({ slug }: { slug: string }) {
  const page = await getLegalPage(slug);
  if (!page) notFound();
  return (
    <section className="section" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <article className="legal">
          <p className="eyebrow">Документ</p>
          <h1 className="h2">{page.title}</h1>
          {page.updatedLabel && <p className="muted">Редакція від {page.updatedLabel}</p>}
          <RichText data={page.content} disableContainer />
        </article>
      </div>
    </section>
  );
}

export async function legalMetadata(slug: string) {
  const page = await getLegalPage(slug);
  return {
    title: page?.meta?.title || page?.title || 'Документ',
    description: page?.meta?.description || undefined,
    alternates: { canonical: `/${slug}` },
  };
}
