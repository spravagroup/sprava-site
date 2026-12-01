import { CITY_LABEL, TOPIC_LABEL, postCover } from '@/lib/cms';
import type { PostCardData } from '@/components/PostCard';

const MONTHS = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];

export function dateLong(iso?: string | null) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

type PostLike = { slug: string; title: string; excerpt?: string | null; publishedAt: string; city?: string | null; topic?: string | null; cover?: unknown };

export function toCard(p: PostLike): PostCardData {
  const city = p.city && p.city !== 'all' ? CITY_LABEL[p.city] : TOPIC_LABEL[p.topic ?? ''] ?? 'Блог';
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return { slug: p.slug, title: p.title, excerpt: p.excerpt ?? '', cover: postCover(p as any), date: dateLong(p.publishedAt), label: city };
}

/** Rough reading time from the Lexical tree: ~180 words per minute. */
export function readingMinutes(content: unknown) {
  let words = 0;
  const walk = (n: unknown) => {
    if (!n || typeof n !== 'object') return;
    const o = n as { text?: string; children?: unknown[]; root?: unknown };
    if (typeof o.text === 'string') words += o.text.split(/\s+/).filter(Boolean).length;
    if (o.root) walk(o.root);
    o.children?.forEach(walk);
  };
  walk(content);
  return Math.max(1, Math.round(words / 180));
}
