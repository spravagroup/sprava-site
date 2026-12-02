import Link from 'next/link';
import { getSettings } from '@/lib/cms';
import { NAV, SITE, phonePretty, telHref } from '@/lib/site';
import { Icon, type IconName } from './Icon';

const ICON: Record<string, IconName> = { instagram: 'instagram', facebook: 'facebook', tiktok: 'tiktok', youtube: 'youtube', telegram: 'tg' };

export async function Footer() {
  const s = await getSettings();
  const socials = s.socials ?? [];
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="stack" style={{ gap: 10, maxWidth: 300 }}>
            <img src="/img/logo-light.svg" alt="SPRAVA Property Group" width={149} height={40} />
            {s.tagline && (
              <span style={{ marginTop: 8 }}>
                {s.tagline.split(/(?<=[.!?])\s+/).map((line, i) => (
                  <span key={i} style={{ display: 'block' }}>{line}</span>
                ))}
              </span>
            )}
          </div>
          <div className="stack" style={{ gap: 10 }}>
            {s.phone && (
              <>
                <span style={{ fontSize: 13, color: 'var(--soft-2)' }}>Телефон</span>
                <a className="footer-phone" href={telHref(s.phone)} data-track="phone">
                  {phonePretty(s.phone)}
                </a>
              </>
            )}
            {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
            {socials.length > 0 && (
              <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                {socials.map((x) => (
                  <a key={x.id ?? x.url} className="social" href={x.url} aria-label={`${x.network}${x.label ? ` · ${x.label}` : ''}`} target="_blank" rel="noopener" data-track="social">
                    <Icon name={ICON[x.network ?? ''] ?? 'link'} size={18} />
                    {x.label && <span aria-hidden="true">{x.label}</span>}
                  </a>
                ))}
              </span>
            )}
          </div>
          <nav aria-label="Розділи" className="stack" style={{ gap: 10 }}>
            {NAV.map((n) => (
              <Link key={n.href} href={n.href}>
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
            <Link href="/polityka-konfidentsiinosti">Політика конфіденційності</Link>
            <Link href="/umovy-vykorystannia">Умови використання</Link>
            <Link href="/cookies">Налаштування cookies</Link>
            <Link href="/agent">Вхід для агентів</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
