import Image from 'next/image';
import Link from 'next/link';

export type PostCardData = { slug: string; title: string; excerpt: string; cover: string; date: string; label: string };

export function PostCard({ p, priority = false }: { p: PostCardData; priority?: boolean }) {
  return (
    <Link href={`/blog/${p.slug}`} className="card">
      <span className="card-img">
        <Image src={p.cover} alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" priority={priority} />
        <span className="card-id">{p.label}</span>
      </span>
      <span className="card-body">
        <span className="card-meta">{p.date}</span>
        <span className="card-title" style={{ fontSize: 19, letterSpacing: '-0.02em' }}>
          {p.title}
        </span>
        <span className="card-meta" style={{ lineHeight: 1.5 }}>
          {p.excerpt}
        </span>
      </span>
    </Link>
  );
}
