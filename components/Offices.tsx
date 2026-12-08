'use client';
import { useState } from 'react';
import { phonePretty, telHref } from '@/lib/site';
import { Icon } from './Icon';

export type OfficeView = { id: number; city: string; address: string; note?: string | null; hours: string[]; map: string; mapQuery: string; instagram?: string | null; phone: string };

/** Office cards side by side; each Google map loads only on request, so no third-party cookies before the visitor asks. */
export function Offices({ offices }: { offices: OfficeView[] }) {
  const [shown, setShown] = useState<number[]>([]);
  return (
    <div className="offices2">
      {offices.map((o, i) => (
        <article key={o.id} className="office2">
          <div className="office2-map">
            {shown.includes(o.id) ? (
              <iframe title={`Карта: офіс SPRAVA, ${o.city}`} src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <button type="button" className="office2-ph" onClick={() => setShown((s) => [...s, o.id])} aria-label={`Показати карту: ${o.city}`}>
                <svg viewBox="0 0 600 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                  <g fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round">
                    <path d={i % 2 ? 'M-20 120 C 140 140, 260 80, 420 110 S 580 160, 640 130' : 'M-20 70 C 120 60, 220 120, 360 100 S 560 40, 640 70'} />
                    <path d={i % 2 ? 'M180 -20 C 200 100, 150 180, 170 300' : 'M80 -20 L 140 300'} />
                    <path d={i % 2 ? 'M460 -20 L 420 300' : 'M380 -20 C 360 80, 420 160, 400 300'} />
                  </g>
                  <g fill="none" stroke="#fff" strokeWidth="4">
                    <path d="M-20 40 L 640 60" />
                    <path d="M-20 210 L 640 195" />
                    <path d="M290 -20 L 310 300" />
                  </g>
                  <path d={i % 2 ? 'M30 150 h 110 v 70 h -110 z' : 'M440 20 h 130 v 70 h -130 z'} fill="#d7e0c4" />
                </svg>
                <span className="office2-pin">
                  <span>SPRAVA · {o.note || o.address}</span>
                  <i />
                </span>
                <span className="office2-hint">Показати карту</span>
              </button>
            )}
          </div>
          <div className="office2-b">
            <span className="muted">{i === 0 ? 'Головний офіс' : 'Офіс'}</span>
            <b className="office2-city">{o.city}</b>
            <span className="office2-addr">{[o.address, o.note].filter(Boolean).join(' · ')}</span>
            {o.hours.length > 0 && <span className="muted">{o.hours.join(' · ')}</span>}
            {o.phone && (
              <a href={telHref(o.phone)} data-track="phone" style={{ fontWeight: 500 }}>
                {phonePretty(o.phone)}
              </a>
            )}
            <div className="office2-btns">
              <a href={o.map} target="_blank" rel="noopener" className="btn btn-primary">
                Прокласти маршрут
              </a>
              {o.instagram && (
                <a href={o.instagram} target="_blank" rel="noopener" className="btn btn-white" data-track="social">
                  <Icon name="instagram" size={18} /> Instagram
                </a>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
