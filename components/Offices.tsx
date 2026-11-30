'use client';
import { useState } from 'react';
import { OFFICES, SITE, phonePretty, telHref, type CityKey } from '@/lib/site';
import { Icon } from './Icon';

/** City tabs; the Google map loads only on request, so no third-party cookies before the visitor asks. */
export function Offices() {
  const [city, setCity] = useState<CityKey>('vin');
  const [map, setMap] = useState(false);
  const o = OFFICES[city];
  const q = encodeURIComponent(`${o.city}, ${o.address}`);
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="seg" role="tablist" aria-label="Офіс" style={{ alignSelf: 'flex-start' }}>
        {(Object.keys(OFFICES) as CityKey[]).map((k) => (
          <button key={k} type="button" role="tab" aria-selected={city === k} onClick={() => setCity(k)}>
            {OFFICES[k].city}
          </button>
        ))}
      </div>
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
          {SITE.phone && (
            <p style={{ margin: 0, display: 'flex', gap: 10 }}>
              <Icon name="phone" />
              <a href={telHref(SITE.phone)}>{phonePretty(SITE.phone)}</a>
            </p>
          )}
          <p style={{ margin: 0, display: 'flex', gap: 10 }}>
            <Icon name="instagram" />
            <a href={o.instagram} target="_blank" rel="noopener">
              Instagram · {o.city}
            </a>
          </p>
          <a href={o.map} target="_blank" rel="noopener" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
            Прокласти маршрут <Icon name="arrow" size={18} />
          </a>
        </div>
        <div className="map">
          {map ? (
            <iframe title={`Карта: офіс SPRAVA, ${o.city}`} src={`https://www.google.com/maps?q=${q}&output=embed`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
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
