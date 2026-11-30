'use client';
import { useState } from 'react';
import { phonePretty, telHref } from '@/lib/site';
import { Icon } from './Icon';

export type OfficeView = { id: number; city: string; address: string; note?: string | null; hours: string[]; map: string; mapQuery: string; instagram?: string | null; phone: string };

/** City tabs; the Google map loads only on request, so no third-party cookies before the visitor asks. */
export function Offices({ offices }: { offices: OfficeView[] }) {
  const [id, setId] = useState(offices[0]?.id);
  const [map, setMap] = useState(false);
  const o = offices.find((x) => x.id === id) ?? offices[0];
  if (!o) return null;
  return (
    <div className="stack" style={{ gap: 24 }}>
      {offices.length > 1 && (
        <div className="seg" role="tablist" aria-label="Офіс" style={{ alignSelf: 'flex-start' }}>
          {offices.map((x) => (
            <button key={x.id} type="button" role="tab" aria-selected={x.id === o.id} onClick={() => setId(x.id)}>
              {x.city}
            </button>
          ))}
        </div>
      )}
      <div className="office" role="tabpanel">
        <div className="stack" style={{ gap: 18 }}>
          <h2 style={{ fontSize: 34, letterSpacing: '-0.05em' }}>{o.city}</h2>
          <p style={{ margin: 0, display: 'flex', gap: 10 }}>
            <Icon name="pin" />
            <span>
              {o.address}
              {o.note && (
                <>
                  <br />
                  <span className="muted">{o.note}</span>
                </>
              )}
            </span>
          </p>
          {o.hours.length > 0 && (
            <p style={{ margin: 0, display: 'flex', gap: 10 }}>
              <Icon name="clock" />
              <span>
                {o.hours.map((h) => (
                  <span key={h} style={{ display: 'block' }}>
                    {h}
                  </span>
                ))}
              </span>
            </p>
          )}
          {o.phone && (
            <p style={{ margin: 0, display: 'flex', gap: 10 }}>
              <Icon name="phone" />
              <a href={telHref(o.phone)} data-track="phone">
                {phonePretty(o.phone)}
              </a>
            </p>
          )}
          {o.instagram && (
            <p style={{ margin: 0, display: 'flex', gap: 10 }}>
              <Icon name="instagram" />
              <a href={o.instagram} target="_blank" rel="noopener" data-track="social">
                Instagram · {o.city}
              </a>
            </p>
          )}
          <a href={o.map} target="_blank" rel="noopener" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
            Прокласти маршрут <Icon name="arrow" size={18} />
          </a>
        </div>
        <div className="map">
          {map ? (
            <iframe title={`Карта: офіс SPRAVA, ${o.city}`} src={`https://www.google.com/maps?q=${encodeURIComponent(o.mapQuery)}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          ) : (
            <button type="button" className="map-ph" onClick={() => setMap(true)}>
              <Icon name="pin" size={28} />
              <span>Показати карту</span>
              <span className="muted" style={{ fontSize: 13 }}>Завантажиться Google Maps</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
