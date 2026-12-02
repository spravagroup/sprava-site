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
  return (await p.find({ collection: 'team', locale, sort: 'order', limit: 100, depth: 1, where: { active: { equals: true }, showOnAbout: { not_equals: false } } })).docs;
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

export type PostCity = 'all' | 'kyiv' | 'vin';

export const getPosts = cache(async (opts: { city?: PostCity | null; limit?: number; exclude?: number } = {}, locale: Locale = 'uk') => {
  const p = await client();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const and: any[] = [{ published: { equals: true } }];
  if (opts.city && opts.city !== 'all') and.push({ city: { in: [opts.city, 'all'] } });
  if (opts.exclude) and.push({ id: { not_equals: opts.exclude } });
  return (await p.find({ collection: 'posts', locale, sort: '-publishedAt', limit: opts.limit ?? 50, depth: 1, where: { and }, select: { content: false } })).docs;
});

export const getPost = cache(async (slug: string, locale: Locale = 'uk') => {
  const p = await client();
  return (await p.find({ collection: 'posts', locale, limit: 1, depth: 1, where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] } })).docs[0] ?? null;
});

const TOPIC_IMG: Record<string, string> = { sell: '/img/agent.jpg', buy: '/img/meeting.jpg', market: '/img/team.jpg', mortgage: '/img/meeting.jpg' };
export const TOPIC_LABEL: Record<string, string> = { sell: 'Продаж', buy: 'Купівля', market: 'Ринок і ціни', mortgage: 'Іпотека' };
export const CITY_LABEL: Record<string, string> = { all: 'Київ і Вінниця', kyiv: 'Київ', vin: 'Вінниця' };

// Branded covers drawn for the first articles (public/img/blog/<slug>.jpg). A cover uploaded in the admin wins.
const STATIC_COVERS = new Set([
  'podatky-pry-prodazhu-kvartyry-2026',
  'tsiny-na-kvartyry-vinnytsia-2026',
  'tsiny-na-kvartyry-kyiv-lystopad-2026',
  'yak-pereviryty-kvartyru-pered-kupivleyu',
  'yak-pereviryty-zabudovnyka-novobudova',
  'yeoselya-2026-umovy',
]);

export function postCover(post: { cover?: number | Media | null; topic?: string | null; slug?: string | null }, size: 'card' | 'hero' = 'card') {
  return (
    mediaUrl(post.cover, size) ??
    (post.slug && STATIC_COVERS.has(post.slug) ? `/img/blog/${post.slug}-v2.jpg` : null) ??
    TOPIC_IMG[post.topic ?? 'buy'] ??
    '/img/meeting.jpg'
  );
}

/** Last 9 digits: the same number written as 380…, +380…, 0… matches. */
export const phoneKey = (v?: string | null) => (v ?? '').replace(/\D/g, '').slice(-9);

/** Team member whose phone matches a LigaPro agent phone (any team member, shown on the site or not). */
export const getAgentProfile = cache(async (phone: string) => {
  const key = phoneKey(phone);
  if (key.length < 9) return null;
  const p = await client();
  const docs = (await p.find({ collection: 'team', limit: 200, depth: 1, where: { phone: { exists: true } } })).docs;
  const matches = docs.filter((d) => phoneKey(d.phone) === key);
  return matches.find((d) => d.photo) ?? matches[0] ?? null;
});
