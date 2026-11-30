'use client';
import Link from 'next/link';
import { useState } from 'react';
import { CAREER } from '@/data/pages';
import { OFFICES } from '@/lib/site';
import { Icon } from './Icon';

const MAX = 4 * 1024 * 1024;

export function CareerForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [error, setError] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const roles = Array.from(new Set(CAREER.vacancies.map((v) => v.title)));

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const phone = String(fd.get('phone') ?? '');
    if (!String(fd.get('name') ?? '').trim()) return fail("Вкажіть ім'я.");
    if (phone.replace(/\D/g, '').length < 10) return fail('Перевірте номер телефону.');
    if (file && file.size > MAX) return fail('Файл завеликий: до 4 МБ.');
    setState('sending');
    try {
      const res = await fetch('/api/career', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(String(res.status));
      setState('done');
      (window as any).dataLayer?.push({ event: 'career_submit' });
    } catch {
      fail('Не вдалося надіслати. Спробуйте ще раз.');
    }
  }
  function fail(m: string) {
    setState('error');
    setError(m);
  }

  if (state === 'done') {
    return (
      <div role="status" className="stack" style={{ gap: 8 }}>
        <strong style={{ fontSize: 24, fontWeight: 500, letterSpacing: '-0.03em' }}>Дякуємо! Анкету отримали.</strong>
        <p className="form-msg">Відповімо протягом кількох робочих днів.</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="stack" style={{ gap: 14 }} noValidate encType="multipart/form-data">
      <div className="row-fields">
        <label className="field">
          Ім&apos;я
          <input className="input" name="name" autoComplete="name" required />
        </label>
        <label className="field">
          Телефон
          <input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="+380" required />
        </label>
      </div>
      <div className="row-fields">
        <label className="field">
          Місто
          <select className="input" name="city">
            <option>{OFFICES.vin.city}</option>
            <option>{OFFICES.kyiv.city}</option>
          </select>
        </label>
        <label className="field">
          Посада
          <select className="input" name="role">
            {roles.map((r) => (
              <option key={r}>{r}</option>
            ))}
            <option>Інша посада</option>
          </select>
        </label>
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="field" style={{ marginBottom: 8 }}>
          Досвід у нерухомості
        </legend>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {['Є досвід', 'Без досвіду'].map((v, i) => (
            <label key={v} style={{ display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
              <input type="radio" name="experience" value={v} defaultChecked={i === 0} /> {v}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="upload">
        <Icon name="upload" size={18} />
        <span>{file ? file.name : 'Прикріпити резюме (PDF, DOC — до 4 МБ)'}</span>
        <input
          type="file"
          name="resume"
          accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          className="sr-only"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        />
      </label>
      <label className="hp" aria-hidden="true">
        Сайт
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <button type="submit" className="btn btn-primary" disabled={state === 'sending'} style={{ alignSelf: 'flex-start' }}>
        {state === 'sending' ? 'Надсилаємо…' : 'Надіслати анкету'}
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
