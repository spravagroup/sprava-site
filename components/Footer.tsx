import Link from 'next/link';
import { getOffices, getSettings } from '@/lib/cms';
import { NAV, SITE, phonePretty, telHref, viberHref } from '@/lib/site';
import { Icon, Mark, type IconName } from './Icon';

const ICON: Record<string, IconName> = { instagram: 'instagram', facebook: 'facebook', tiktok: 'tiktok', youtube: 'youtube', telegram: 'tg' };

export async function Footer() {
  const [s, offices] = await Promise.all([getSettings(), getOffices()]);
  const socials = s.socials ?? [];
  const lines = (s.tagline ?? '').split(/(?<=[.!?])\s+/).filter(Boolean);
  const hours = offices.find((o) => o.hours?.length)?.hours ?? [];
  return (
    <footer className="footer">
      <Mark className="f-mark" />
      <div className="wrap">
        <div className="f-top">
          {lines.length > 0 && (
            <p className="f-slogan">
              {lines[0]}
              {lines.slice(1).map((l, i) => (
                <span key={i} style={{ display: 'block' }}>
                  {l}
                </span>
              ))}
            </p>
          )}
          {s.phone && (
            <div className="f-cta">
              <a href={telHref(s.phone)} data-track="phone">
                {phonePretty(s.phone)}
              </a>
              {s.viber && (
                <a href={viberHref(s.viber)} data-track="viber">
                  Viber
                </a>
              )}
              {s.telegram && (
                <a href={s.telegram} target="_blank" rel="noopener" data-track="telegram">
                  Telegram
                </a>
              )}
            </div>
          )}
        </div>
        <div className="f-cols">
          <div style={{ gap: 18 }}>
            <img src="/img/logo-light.svg" alt="SPRAVA Property Group" width={149} height={40} />
            {socials.length > 0 && (
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {socials.map((x) => (
                  <a key={x.id ?? x.url} className="social" href={x.url} aria-label={`${x.network}${x.label ? ` · ${x.label}` : ''}`} target="_blank" rel="noopener" data-track="social">
                    <Icon name={ICON[x.network ?? ''] ?? 'link'} size={18} />
                    {x.label && <span aria-hidden="true">{x.label}</span>}
                  </a>
                ))}
              </span>
            )}
          </div>
          {offices.length > 0 && (
            <div>
              <p className="f-h">Офіси</p>
              {offices.map((o, i) => (
                <span key={o.id} style={{ display: 'flex', flexDirection: 'column', gap: 2, marginTop: i ? 8 : 0 }}>
                  <span className="f-city">{o.city}</span>
                  <span>{[o.address, o.note].filter(Boolean).join(' · ')}</span>
                </span>
              ))}
            </div>
          )}
          <div>
            <p className="f-h">Контакти</p>
            {s.phone && (
              <a className="footer-phone" href={telHref(s.phone)} data-track="phone">
                {phonePretty(s.phone)}
              </a>
            )}
            {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
            {hours.map((h) => (
              <span key={h.id ?? h.line}>{h.line}</span>
            ))}
          </div>
          <nav aria-label="Розділи">
            <p className="f-h">Розділи</p>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {SITE.name}
            <span className="f-dev">
              <span className="f-sep"> · </span>
              Сайт розроблено{' '}
              <a href="https://svitova.com.ua" target="_blank" rel="noopener">
                SVITOVA
              </a>
            </span>
          </span>
          <span className="f-legal">
            <Link href="/polityka-konfidentsiinosti">Політика конфіденційності</Link>
            <Link href="/umovy-vykorystannia">Умови використання</Link>
            <Link href="/cookies">Налаштування cookies</Link>
            <Link href="/agent" className="agent">
              Вхід для агентів
            </Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
