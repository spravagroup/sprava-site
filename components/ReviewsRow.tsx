'use client';

import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

type Review = { id: string | number; name: string; tag?: string | null; text: string };

function ReviewCard({ r }: { r: Review }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const text = useRef<HTMLQuoteElement>(null);
  useEffect(() => {
    const check = () => {
      const el = text.current;
      if (el && !el.classList.contains('open')) setLong(el.scrollHeight > el.clientHeight + 2);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return (
    <figure className="review" style={{ margin: 0 }}>
      <span style={{ display: 'flex', gap: 2, color: 'var(--forest)' }} aria-label="Оцінка 5 з 5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Icon key={i} name="star" size={16} fill />
        ))}
      </span>
      <blockquote ref={text} className={'review-text' + (open ? ' open' : '')}>{r.text}</blockquote>
      {long && (
        <button type="button" className="review-more" onClick={() => setOpen(!open)}>
          {open ? 'Згорнути' : 'Читати повністю'}
        </button>
      )}
      <figcaption style={{ display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 14, color: 'var(--muted)', marginTop: 'auto' }}>
        <span style={{ fontWeight: 500, color: 'var(--graphite)' }}>{r.name}</span>
        <span>{r.tag}</span>
      </figcaption>
    </figure>
  );
}

export default function ReviewsRow({ reviews }: { reviews: Review[] }) {
  const row = useRef<HTMLDivElement>(null);
  const go = (dir: number) => {
    const el = row.current;
    if (!el) return;
    const card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 20), behavior: 'smooth' });
  };
  return (
    <div className="stack" style={{ gap: 16 }}>
      <div ref={row} className="reviews-row">
        {reviews.map((r) => (
          <ReviewCard key={r.id} r={r} />
        ))}
      </div>
      {reviews.length > 1 && (
        <div className="reviews-nav">
          <button type="button" onClick={() => go(-1)} aria-label="Попередні відгуки">
            <span style={{ display: 'inline-flex', transform: 'rotate(180deg)' }}>
              <Icon name="arrow" size={18} />
            </span>
          </button>
          <button type="button" onClick={() => go(1)} aria-label="Наступні відгуки">
            <Icon name="arrow" size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
