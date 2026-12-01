'use client';
import { track } from '@/lib/track';
import { useState } from 'react';
import Link from 'next/link';

export type LeadKind = 'consult' | 'callback' | 'exclusive' | 'contact';

type Field = 'name' | 'phone' | 'message';

/** One form component for every lead on the site. Sends to /api/lead. */
export function LeadForm({
  kind,
  submitLabel,
  fields = ['phone', 'name'],
  extra,
  dark = false,
  objectId,
  children,
}: {
  kind: LeadKind;
  submitLabel: string;
  fields?: Field[];
  extra?: Record<string, string>;
  dark?: boolean;
  objectId?: string;
  children?: React.ReactNode;
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get('phone') ?? '').replace(/[^\d+]/g, '');
    if (phone.replace(/\D/g, '').length < 10) {
      setState('error');
      setError('Перевірте номер телефону.');
      return;
    }
    setState('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          kind,
          phone,
          name: fd.get('name') ?? '',
          message: fd.get('message') ?? '',
          website: fd.get('website') ?? '', // honeypot
          objectId: objectId ?? '',
          page: typeof location !== 'undefined' ? location.pathname : '',
          ...extra,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('done');
      track('generate_lead', { lead_kind: kind });
    } catch {
      setState('error');
      setError('Не вдалося надіслати. Спробуйте ще раз або зателефонуйте нам.');
    }
  }

  if (state === 'done') {
    return (
      <div role="status" className="stack" style={{ gap: 8 }}>
        <strong style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.03em' }}>Дякуємо! Заявку отримали.</strong>
        <p className="form-msg">Зателефонуємо найближчим часом у робочі години.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`stack${dark ? ' form-dark' : ''}`} style={{ gap: 14 }} noValidate>
      {children}
      {fields.map((f) =>
        f === 'phone' ? (
          <label key={f} className="field">
            Телефон
            <input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+380" required />
          </label>
        ) : f === 'name' ? (
          <label key={f} className="field">
            Ім&apos;я{fields.includes('message') ? '' : " (необов'язково)"}
            <input className="input" name="name" autoComplete="name" />
          </label>
        ) : (
          <label key={f} className="field">
            Повідомлення
            <textarea className="input" name="message" rows={4} />
          </label>
        ),
      )}
      <label className="hp" aria-hidden="true">
        Сайт
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className={`btn btn-block ${dark ? 'btn-lime' : 'btn-primary'}`} disabled={state === 'sending'}>
        {state === 'sending' ? 'Надсилаємо…' : submitLabel}
      </button>
      {state === 'error' && (
        <p className="form-msg err" role="alert">
          {error}
        </p>
      )}
      <p className="consent">
        Натискаючи кнопку, ви погоджуєтесь з <Link href="/polityka-konfidentsiinosti">політикою конфіденційності</Link>.
      </p>
    </form>
  );
}
