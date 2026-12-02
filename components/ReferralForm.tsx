'use client';
import { track } from '@/lib/track';
import Link from 'next/link';
import { useState } from 'react';

const digits = (v: FormDataEntryValue | null) => String(v ?? '').replace(/[^\d+]/g, '');

/** «Спільна SPRAVA»: a partner recommends an owner. Sends to /api/lead as kind "referral". */
export function ReferralForm({ cities, goals }: { cities: string[]; goals: string[] }) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const partnerPhone = digits(fd.get('partnerPhone'));
    const phone = digits(fd.get('phone'));
    const fail = (msg: string) => {
      setState('error');
      setError(msg);
    };
    if (partnerPhone.replace(/\D/g, '').length < 10) return fail('Перевірте ваш номер телефону.');
    if (phone.replace(/\D/g, '').length < 10) return fail('Перевірте номер телефону власника.');
    if (!fd.get('consent')) return fail('Підтвердіть, що власник погодився на дзвінок.');
    setState('sending');
    try {
      const res = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          kind: 'referral',
          partnerName: fd.get('partnerName') ?? '',
          partnerPhone,
          name: fd.get('name') ?? '',
          phone,
          city: fd.get('city') ?? '',
          goal: fd.get('goal') ?? '',
          message: fd.get('message') ?? '',
          website: fd.get('website') ?? '',
          page: location.pathname,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('done');
      track('generate_lead', { lead_kind: 'referral' });
    } catch {
      fail('Не вдалося надіслати. Спробуйте ще раз або зателефонуйте нам.');
    }
  }

  if (state === 'done') {
    return (
      <div role="status" className="stack" style={{ gap: 12 }}>
        <strong style={{ fontSize: 22, fontWeight: 500, letterSpacing: '-0.03em' }}>Дякуємо! Рекомендацію отримали.</strong>
        <p className="form-msg">Менеджер зв&apos;яжеться з власником протягом робочого дня, а вам повідомить, як іде справа.</p>
        <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setState('idle')}>
          Порекомендувати ще одного
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="stack" style={{ gap: 14 }} noValidate>
      <p className="form-legend">Ви</p>
      <div className="form-row">
        <label className="field">
          Ваше ім&apos;я
          <input className="input" name="partnerName" autoComplete="name" required />
        </label>
        <label className="field">
          Ваш телефон
          <input className="input" name="partnerPhone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+380" required />
        </label>
      </div>
      <p className="form-legend">Власник</p>
      <div className="form-row">
        <label className="field">
          Ім&apos;я власника
          <input className="input" name="name" autoComplete="off" />
        </label>
        <label className="field">
          Телефон власника
          <input className="input" name="phone" type="tel" inputMode="tel" autoComplete="off" placeholder="+380" required />
        </label>
      </div>
      <div className="form-row">
        <label className="field">
          Місто
          <select className="input" name="city" defaultValue={cities[0]}>
            {cities.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Що потрібно
          <select className="input" name="goal" defaultValue={goals[0]}>
            {goals.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        Коментар (необов&apos;язково)
        <textarea className="input" name="message" rows={3} placeholder="Що продає, район, коли зручно дзвонити" />
      </label>
      <label className="check">
        <input type="checkbox" name="consent" value="1" />
        <span>Власник знає про рекомендацію й погодився, щоб SPRAVA йому зателефонувала</span>
      </label>
      <label className="hp" aria-hidden="true">
        Сайт
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className="btn btn-block btn-primary" disabled={state === 'sending'}>
        {state === 'sending' ? 'Надсилаємо…' : 'Передати рекомендацію'}
      </button>
      {state === 'error' && (
        <p className="form-msg err" role="alert">
          {error}
        </p>
      )}
      <p className="consent">
        Натискаючи кнопку, ви погоджуєтесь з <Link href="/polityka-konfidentsiinosti">політикою конфіденційності</Link> і{' '}
        <a href="#rules">правилами програми</a>.
      </p>
    </form>
  );
}
