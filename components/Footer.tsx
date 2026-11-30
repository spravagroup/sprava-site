import Link from 'next/link';
import { NAV, SITE, phonePretty, telHref } from '@/lib/site';
import { Icon } from './Icon';

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="stack" style={{ gap: 10, maxWidth: 300 }}>
            <img src="/img/logo-light.svg" alt="SPRAVA Property Group" width={149} height={40} />
            <span style={{ marginTop: 8 }}>{SITE.tagline}</span>
          </div>
          {(SITE.phone || SITE.socials.length > 0) && (
            <div className="stack" style={{ gap: 10 }}>
              {SITE.phone && (
                <>
                  <span style={{ fontSize: 13, color: 'var(--soft-2)' }}>Телефон</span>
                  <a className="footer-phone" href={telHref(SITE.phone)}>
                    {phonePretty(SITE.phone)}
                  </a>
                </>
              )}
              {SITE.socials.length > 0 && (
                <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
                  {SITE.socials.map((s) => (
                    <a key={s.name} className="social" href={s.href} aria-label={s.name} target="_blank" rel="noopener">
                      <Icon name="instagram" size={18} />
                      <span aria-hidden="true">{s.short}</span>
                    </a>
                  ))}
                </span>
              )}
            </div>
          )}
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
          </span>
        </div>
      </div>
    </footer>
  );
}
