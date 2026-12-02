'use client';
import { track } from '@/lib/track';
import Link from 'next/link';
import { useState } from 'react';

const digits = (v: FormDataEntryValue | null) => String(v ?? '').replace(/[^\d+]/g, '');

/** «Спільна SPRAVA»: a partner recommends an owner. Sends to /api/lead as kind "referral". */
export function ReferralForm({ cities }: { cities: string[] }) {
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
          phone,
          city: fd.get('city') ?? '',
          goal: 'Продаж',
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
        <p className="form-msg">Зателефонуємо власнику протягом робочого дня, а вам напишемо, як іде справа.</p>
        <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => setState('idle')}>
          Порекомендувати ще одного
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="stack" style={{ gap: 14 }} noValidate>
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
      <div className="form-row">
        <label className="field">
          Телефон власника
          <input className="input" name="phone" type="tel" inputMode="tel" autoComplete="off" placeholder="+380" required />
        </label>
        <fieldset className="field seg-radio">
          <legend>Місто</legend>
          <div>
            {cities.map((c, i) => (
              <label key={c}>
                <input type="radio" name="city" value={c} defaultChecked={i === 0} />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <label className="check">
        <input type="checkbox" name="consent" value="1" />
        <span>Власник погодився на дзвінок від SPRAVA</span>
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
        Натискаючи кнопку, ви погоджуєтесь з <Link href="/polityka-konfidentsiinosti">політикою конфіденційності</Link>.
      </p>
    </form>
  );
}
