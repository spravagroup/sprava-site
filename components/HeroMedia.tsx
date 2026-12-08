import Image, { type StaticImageData } from 'next/image';
import type { Media } from '@/cms/payload-types';
import { mediaUrl } from '@/lib/cms';
import { Mark } from './Icon';

/** Hero photo: the one uploaded in the admin, otherwise the brandbook picture. */
export function HeroMedia({
  media,
  fallback,
  fallbackAlt,
  alt: altShape = false,
  shape,
  children,
}: {
  media?: number | Media | null;
  fallback: StaticImageData;
  fallbackAlt: string;
  alt?: boolean;
  shape?: 'br';
  children?: React.ReactNode;
}) {
  const url = mediaUrl(media ?? null, 'hero');
  const alt = (typeof media === 'object' && media?.alt) || fallbackAlt;
  return (
    <div className={`hero-media${altShape ? ' alt' : ''}${shape ? ` ${shape}` : ''}`}>
      {url ? (
        <Image src={url} alt={alt} fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} />
      ) : (
        <Image src={fallback} alt={fallbackAlt} fill priority sizes="(max-width: 900px) 100vw, 50vw" style={{ objectFit: 'cover', borderRadius: 24 }} placeholder="blur" />
      )}
      <Mark className="hero-mark" />
      {children}
    </div>
  );
}

export function Accent({ title, accent }: { title?: string | null; accent?: string | null }) {
  return (
    <>
      {title?.replace(/ —/g, '\u00a0—')}
      {accent && (
        <>
          {' '}
          <span className="accent">{accent}</span>
        </>
      )}
    </>
  );
}
