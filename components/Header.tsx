'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { NAV, phonePretty, telHref } from '@/lib/site';
import { ConsultButton } from './Consult';
import { Icon } from './Icon';

/** Pages that open with a dark hero: the header blends into it. */
const DARK_HEAD = ['/', '/pro-nas', '/kariera', '/nash-pidkhid', '/spilna-sprava', '/kontakty', '/nerukhomist', '/blog'];
const isDark = (path: string) => DARK_HEAD.includes(path) || path.startsWith('/nerukhomist/') || path.startsWith('/blog/');

export function Header({ phone }: { phone: string }) {
  const path = usePathname();
  const dark = isDark(path);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <header className={`header${dark ? ' dark' : ''}${open ? ' open' : ''}${scrolled ? ' scrolled' : ''}`}>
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
  // Shown once the first screen is scrolled past, so it doesn't repeat the hero's own buttons.
  // Hidden again while a form is on screen: it would cover the fields and offer a second, different form.
  const path = usePathname();
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      const h = window.innerHeight;
      const overForm = Array.from(document.querySelectorAll('main form')).some((f) => {
        const r = f.getBoundingClientRect();
        return r.top < h && r.bottom > 0;
      });
      setOn(window.scrollY > h * 0.6 && !overForm);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [path]);
  // An object page has its own bar with the price and the agent's phone.
  if (path.startsWith('/nerukhomist/')) return null;
  return (
    <div className={`mbar${on ? ' on' : ''}`} aria-hidden={!on}>
      {phone && (
        <a className="icon-btn" href={telHref(phone)} aria-label="Зателефонувати" data-track="phone">
          <Icon name="phone" />
        </a>
      )}
      <ConsultButton className="btn btn-primary" />
    </div>
  );
}
