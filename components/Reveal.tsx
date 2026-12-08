'use client';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

// Things that fade up as they scroll into view. Added after hydration, so nothing is hidden without JS.
const TARGETS = [
  'main .section .h2',
  'main .section .lead',
  'main .tiles5 > li',
  'main .x-card',
  'main .vs-card',
  'main .line5 > li',
  'main .case',
  'main .case-review',
  'main .grid-cards > *',
  'main .steps > li',
  'main .benefits > li',
  'main .tiles > *',
  'main .faq details',
  'main .review',
  'main .closing-panel',
  'main .form-panel',
  'main .form-card',
  'main .ask-card',
  'main .ref-steps > li',
  'main .ref-mock',
  'main .vacancies > li',
  'main .cities > *',
  'main .office',
].join(',');

export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter((el) => !el.closest('.hero') && !el.dataset.rv);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).classList.add('rv-in');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px', threshold: 0.01 },
    );
    const vh = window.innerHeight;
    for (const el of els) {
      el.dataset.rv = '1';
      if (el.getBoundingClientRect().top < vh * 0.92) continue; // already on screen: leave it as is
      const sibs = el.parentElement ? Array.from(el.parentElement.children) : [];
      const i = Math.max(0, sibs.indexOf(el));
      el.style.setProperty('--rv-d', `${Math.min(i, 5) * 70}ms`);
      el.classList.add('rv');
      io.observe(el);
    }
    // Near the bottom of the page some blocks can't scroll far enough to trigger: show whatever is left.
    const onScroll = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 200) return;
      document.querySelectorAll('.rv:not(.rv-in)').forEach((el) => el.classList.add('rv-in'));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [path]);
  return null;
}
