'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, phonePretty, telHref } from '@/lib/site';
import { ConsultButton } from './Consult';
import { Icon } from './Icon';

export function Header({ phone }: { phone: string }) {
  const path = usePathname();
  const dark = path === '/';
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className={`header${dark ? ' dark' : ''}${open ? ' open' : ''}`}>
      <div className="wrap header-in">
        <Link href="/" className="logo" aria-label="SPRAVA Property Group — на головну">
          <img src={dark ? '/img/logo-light.svg' : '/img/logo.svg'} alt="SPRAVA Property Group" width={149} height={40} />
        </Link>
        <nav id="main-nav" aria-label="Головне меню" className="nav">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={path.startsWith(n.href) ? 'page' : undefined}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="header-cta">
          {phone && (
            <a className="header-phone" href={telHref(phone)} data-track="phone">
              {phonePretty(phone)}
            </a>
          )}
          <ConsultButton className={`btn btn-sm ${dark ? 'btn-lime' : 'btn-primary'}`} />
          <button
            type="button"
            className="burger"
            aria-expanded={open}
            aria-controls="main-nav"
            aria-label={open ? 'Закрити меню' : 'Відкрити меню'}
            onClick={() => setOpen((v) => !v)}
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  );
}

/** Phone and consultation always at hand on mobile. */
export function MobileBar({ phone }: { phone: string }) {
  return (
    <div className="mbar">
      {phone && (
        <a className="icon-btn" href={telHref(phone)} aria-label="Зателефонувати" data-track="phone">
          <Icon name="phone" />
        </a>
      )}
      <ConsultButton className="btn btn-primary" />
    </div>
  );
}
