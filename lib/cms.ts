import 'server-only';
import config from '@payload-config';
import { getPayload } from 'payload';
import { cache } from 'react';
import type { Config, Media, Office } from '@/cms/payload-types';

// Everything editable in the admin is read through these helpers. React's cache() dedupes calls within one render;
// pages are regenerated whenever something is saved in the admin (see cms/revalidate.ts).

export type Locale = 'uk' | 'en';
type GlobalSlug = keyof Config['globals'];

const client = cache(() => getPayload({ config }));

export const getGlobal = cache(async <S extends GlobalSlug>(slug: S, locale: Locale = 'uk') => {
  const p = await client();
  return (await p.findGlobal({ slug, locale, depth: 1 })) as Config['globals'][S];
});

export const getSettings = () => getGlobal('settings');

export const getOffices = cache(async (locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'offices', locale, sort: 'order', limit: 20, depth: 0 })).docs;
});

export const getTeam = cache(async (locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'team', locale, sort: 'order', limit: 100, depth: 1, where: { active: { equals: true } } })).docs;
});

export const getVacancies = cache(async (locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'vacancies', locale, sort: 'order', limit: 100, depth: 1, where: { status: { equals: 'active' } } })).docs;
});

export const getFaq = cache(async (locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'faq', locale, sort: 'order', limit: 100, depth: 0 })).docs.map((f) => ({ q: f.question, a: f.answer }));
});

export const getReviews = cache(async (locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'reviews', locale, sort: 'order', limit: 30, depth: 0, where: { published: { equals: true } } })).docs;
});

export const getLegalPage = cache(async (slug: string, locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'pages', locale, limit: 1, depth: 1, where: { slug: { equals: slug } } })).docs[0] ?? null;
});

export const findRedirect = cache(async (from: string) => {
  const p = await client();
  const doc = (await p.find({ collection: 'redirects', limit: 1, depth: 1, where: { from: { equals: from } } })).docs[0];
  if (!doc) return null;
  const to = doc.to;
  let url = to?.url ?? '';
  if (to?.type === 'reference' && to.reference && typeof to.reference.value === 'object') {
    url = `/${(to.reference.value as { slug?: string }).slug ?? ''}`;
  }
  return url ? { url, permanent: doc.type !== '302' } : null;
});

/** Public URL of an uploaded image, or null. */
export function mediaUrl(m: number | Media | null | undefined, size?: 'card' | 'hero') {
  if (!m || typeof m === 'number') return null;
  return (size && m.sizes?.[size]?.url) || m.url || null;
}

export function mapUrl(o: Pick<Office, 'mapQuery' | 'city' | 'address'>) {
  return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(o.mapQuery || `${o.city}, ${o.address}`);
}

/** Catalog regions come from the CRM; offices are matched to them by city name. */
export function officeForRegion<T extends { city: string }>(offices: T[], region: 'vin' | 'kyiv' | null) {
  if (!region) return null;
  return offices.find((o) => (region === 'vin' ? o.city.startsWith('Вінниц') : o.city.startsWith('Київ'))) ?? null;
}

type SeoGlobal = { meta?: { title?: string | null; description?: string | null; image?: number | Media | null } | null };

/** Next.js metadata from a global's SEO tab, with fallbacks. */
export async function seoMetadata(slug: 'home' | 'catalog' | 'exclusive' | 'about' | 'career' | 'contacts', fallback: { title: string; description: string; canonical: string }) {
  const g = (await getGlobal(slug)) as SeoGlobal;
  const img = mediaUrl(g.meta?.image ?? null, 'hero');
  return {
    title: g.meta?.title || fallback.title,
    description: g.meta?.description || fallback.description,
    alternates: { canonical: fallback.canonical },
    openGraph: img ? { images: [img] } : undefined,
  };
}
