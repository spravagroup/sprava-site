import type { MetadataRoute } from 'next';
import { getOffers } from '@/lib/feed';
import { getPosts } from '@/lib/cms';
import { SITE } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/nerukhomist', '/blog', '/nash-pidkhid', '/pro-nas', '/kariera', '/kontakty', '/polityka-konfidentsiinosti', '/umovy-vykorystannia'];
  let offers: Awaited<ReturnType<typeof getOffers>> = [];
  try {
    offers = await getOffers();
  } catch {}
  let posts: Awaited<ReturnType<typeof getPosts>> = [];
  try {
    posts = await getPosts({ limit: 500 });
  } catch {}
  return [
    ...posts.map((p) => ({ url: `${SITE.url}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: 'monthly' as const, priority: 0.6 })),
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...offers.map((o) => ({ url: `${SITE.url}/nerukhomist/${o.id}`, lastModified: o.updated || undefined, changeFrequency: 'daily' as const, priority: 0.6 })),
  ];
}
