'use client';
import { useState } from 'react';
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

export function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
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
