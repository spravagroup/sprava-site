import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { posts } from './data/blog-posts';

// Seeds the first six blog articles. Body text is a small Markdown subset converted to Lexical JSON here.

const base = { version: 1, format: '', indent: 0, direction: 'ltr' } as const;

/** Inline: **bold** and [text](url). */
function inline(src: string) {
  const out: unknown[] = [];
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  const txt = (text: string, format = 0) => ({ type: 'text', text, format, detail: 0, mode: 'normal', style: '', version: 1 });
  while ((m = re.exec(src))) {
    if (m.index > last) out.push(txt(src.slice(last, m.index)));
    if (m[1]) out.push(txt(m[1], 1));
    else
      out.push({
        ...base,
        type: 'link',
        version: 3,
        fields: { linkType: 'custom', url: m[3], newTab: !m[3].startsWith('/') },
        children: [txt(m[2])],
      });
    last = re.lastIndex;
  }
  if (last < src.length) out.push(txt(src.slice(last)));
  return out;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function markdownToLexical(md: string): any {
  const children: unknown[] = [];
  const lines = md.trim().split('\n');
  let list: { tag: 'ul' | 'ol'; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const l = list;
    children.push({
      ...base,
      type: 'list',
      listType: l.tag === 'ul' ? 'bullet' : 'number',
      tag: l.tag,
      start: 1,
      children: l.items.map((t, i) => ({ ...base, type: 'listitem', value: i + 1, children: inline(t) })),
    });
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trimEnd();
    const ul = /^- (.*)$/.exec(line);
    const ol = /^\d+\. (.*)$/.exec(line);
    if (ul || ol) {
      const tag = ul ? 'ul' : 'ol';
      if (!list || list.tag !== tag) {
        flush();
        list = { tag, items: [] };
      }
      list.items.push((ul ?? ol)![1]);
      continue;
    }
    flush();
    if (!line.trim()) continue;
    const h = /^(#{2,3}) (.*)$/.exec(line);
    if (h) {
      children.push({ ...base, type: 'heading', tag: h[1].length === 2 ? 'h2' : 'h3', children: inline(h[2]) });
      continue;
    }
    const q = /^> (.*)$/.exec(line);
    if (q) {
      children.push({ ...base, type: 'quote', children: inline(q[1]) });
      continue;
    }
    children.push({ ...base, type: 'paragraph', textFormat: 0, textStyle: '', children: inline(line) });
  }
  flush();
  return { root: { ...base, type: 'root', children } };
}

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const ctx = { req, overrideAccess: true, context: { seed: true } } as const;
  for (const p of posts) {
    const exists = await payload.find({ ...ctx, collection: 'posts', where: { slug: { equals: p.slug } }, limit: 1, depth: 0 });
    if (exists.docs.length) continue;
    await payload.create({
      ...ctx,
      collection: 'posts',
      locale: 'uk',
      data: {
        title: p.title,
        slug: p.slug,
        excerpt: p.excerpt,
        city: p.city,
        topic: p.topic,
        published: true,
        publishedAt: p.publishedAt,
        content: markdownToLexical(p.body),
        meta: { title: p.metaTitle, description: p.metaDescription },
      },
    });
  }
}

export async function down({ payload, req }: MigrateDownArgs): Promise<void> {
  await payload.delete({ req, overrideAccess: true, collection: 'posts', where: { slug: { in: posts.map((p) => p.slug) } } });
}
