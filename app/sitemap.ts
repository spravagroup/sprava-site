import type { MetadataRoute } from 'next';
import { getOffers } from '@/lib/feed';
import { SITE } from '@/lib/site';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages = ['', '/nerukhomist', '/nash-pidkhid', '/pro-nas', '/kariera', '/kontakty', '/polityka-konfidentsiinosti', '/umovy-vykorystannia'];
  let offers: Awaited<ReturnType<typeof getOffers>> = [];
  try {
    offers = await getOffers();
  } catch {}
  return [
    ...pages.map((p) => ({ url: `${SITE.url}${p}`, changeFrequency: 'weekly' as const, priority: p === '' ? 1 : 0.7 })),
    ...offers.map((o) => ({ url: `${SITE.url}/nerukhomist/${o.id}`, lastModified: o.updated || undefined, changeFrequency: 'daily' as const, priority: 0.6 })),
  ];
}
