import Image from 'next/image';
import Link from 'next/link';
import type { Offer } from '@/lib/feed';
import { floorLine, place, price, shortTitle } from '@/lib/format';

export function OfferCard({ o, priority = false }: { o: Offer; priority?: boolean }) {
  const t = shortTitle(o);
  return (
    <Link href={`/nerukhomist/${o.id}`} className="card">
      <span className="card-img">
        {o.images[0] ? (
          <Image src={o.images[0]} alt={t} fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" priority={priority} />
        ) : null}
        <span className="card-id">№ {o.id}</span>
      </span>
      <span className="card-body">
        <span className="card-price">{price(o)}</span>
        <span className="card-title">{t}</span>
        <span className="card-meta">{place(o)}</span>
        {floorLine(o) && <span className="card-meta">{floorLine(o)}</span>}
      </span>
    </Link>
  );
}
