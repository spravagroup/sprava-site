'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';

export function CopyId({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="id-chip"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(id);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
      aria-label={`Скопіювати номер об'єкта ${id}`}
    >
      № {id} <Icon name={done ? 'check' : 'copy'} size={15} />
      <span className="sr-only" aria-live="polite">{done ? 'Скопійовано' : ''}</span>
    </button>
  );
}

export function ShareButton({ title, className = 'btn btn-outline btn-sm' }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        const url = location.href;
        if (navigator.share) {
          try {
            await navigator.share({ title, url });
          } catch {}
          return;
        }
        try {
          await navigator.clipboard.writeText(url);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {}
      }}
    >
      <Icon name="share" size={18} /> {copied ? 'Посилання скопійовано' : 'Поділитися'}
    </button>
  );
}

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  if (images.length === 0) return <div className="gallery-main pale" />;
  const go = (d: number) => setI((v) => (v + d + images.length) % images.length);
  return (
    <div className="gallery" aria-roledescription="галерея" aria-label={`Фото: ${alt}`}>
      <div className="gallery-main">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={`${alt} — фото ${i + 1} з ${images.length}`} />
        {images.length > 1 && (
          <>
            <button type="button" className="icon-btn gallery-prev" aria-label="Попереднє фото" onClick={() => go(-1)}>
              <Icon name="back" />
            </button>
            <button type="button" className="icon-btn gallery-next" aria-label="Наступне фото" onClick={() => go(1)}>
              <Icon name="arrow" />
            </button>
            <span className="gallery-count">
              {i + 1} / {images.length}
            </span>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="gallery-thumbs">
          {images.map((src, k) => (
            <button key={src} type="button" aria-label={`Фото ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Photos as a mosaic (one large + four small) on wide screens and a swipeable strip on phones;
 * any photo opens the full-screen viewer (arrows, Esc, swipe).
 */
export function PhotoMosaic({ images, alt }: { images: string[]; alt: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [slide, setSlide] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  if (images.length === 0) return <div className="mosaic-empty" />;
  const tiles = images.slice(0, 5);
  return (
    <div className="mosaic-wrap">
      <div className={`mosaic n${tiles.length}`}>
        {tiles.map((src, k) => (
          <button key={src} type="button" className="mosaic-tile" onClick={() => setOpen(k)} aria-label={`Відкрити фото ${k + 1} з ${images.length}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={k === 0 ? alt : ''} loading={k === 0 ? 'eager' : 'lazy'} fetchPriority={k === 0 ? 'high' : undefined} />
          </button>
        ))}
        {images.length > 1 && (
          <button type="button" className="mosaic-all" onClick={() => setOpen(0)}>
            <Icon name="board" size={16} /> Усі фото · {images.length}
          </button>
        )}
      </div>
      <div
        className="mstrip"
        ref={strip}
        onScroll={(e) => {
          const el = e.currentTarget;
          setSlide(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {images.map((src, k) => (
          <button key={src} type="button" onClick={() => setOpen(k)} aria-label={`Відкрити фото ${k + 1} з ${images.length}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={k === 0 ? alt : ''} loading={k < 2 ? 'eager' : 'lazy'} />
          </button>
        ))}
      </div>
      {images.length > 1 && (
        <span className="mstrip-count" aria-hidden="true">
          {slide + 1} / {images.length}
        </span>
      )}
      {open !== null && <Lightbox images={images} alt={alt} start={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Lightbox({ images, alt, start, onClose }: { images: string[]; alt: string; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const go = useCallback((d: number) => setI((v) => (v + d + images.length) % images.length), [images.length]);
  const touch = useRef<number | null>(null);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', key);
    };
  }, [go, onClose]);
  return (
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Фото: ${alt}`}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      <div className="lb-top">
        <span>
          {i + 1} / {images.length}
        </span>
        <button type="button" className="lb-btn" onClick={onClose} aria-label="Закрити" autoFocus>
          <Icon name="close" />
        </button>
      </div>
      <div className="lb-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={images[i]} alt={`${alt} — фото ${i + 1} з ${images.length}`} />
        {images.length > 1 && (
          <>
            <button type="button" className="lb-btn lb-prev" aria-label="Попереднє фото" onClick={() => go(-1)}>
              <Icon name="back" />
            </button>
            <button type="button" className="lb-btn lb-next" aria-label="Наступне фото" onClick={() => go(1)}>
              <Icon name="arrow" />
            </button>
          </>
        )}
      </div>
      {images.length > 1 && (
        <div className="lb-thumbs">
          {images.map((src, k) => (
            <button key={src} type="button" aria-label={`Фото ${k + 1}`} aria-current={k === i} onClick={() => setI(k)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Object page on phones: price and the agent's phone stay at hand once the first screen is passed. */
export function ObjectBar({ price, tel, formId }: { price: string; tel: string; formId: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const check = () => {
      const h = window.innerHeight;
      const f = document.getElementById(formId);
      const r = f?.getBoundingClientRect();
      const overForm = !!r && r.top < h && r.bottom > 0;
      setOn(window.scrollY > h * 0.5 && !overForm);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [formId]);
  return (
    <div className={`mbar obj-bar${on ? ' on' : ''}`} aria-hidden={!on}>
      <span className="obj-bar-price">{price}</span>
      <a className="icon-btn" href={`#${formId}`} aria-label="Замовити дзвінок" tabIndex={on ? 0 : -1}>
        <Icon name="callback" />
      </a>
      {tel && (
        <a className="btn btn-primary" href={tel} data-track="phone" tabIndex={on ? 0 : -1}>
          <Icon name="phone" size={18} /> Подзвонити
        </a>
      )}
    </div>
  );
}
