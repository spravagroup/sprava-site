'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AgentLoginForm() {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setState('sending');
    const r = await fetch('/api/agent/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: fd.get('phone'), password: fd.get('password') }),
    }).catch(() => null);
    if (r?.ok) {
      router.refresh();
      return;
    }
    setState('error');
    setError(r?.status === 429 ? 'Забагато спроб. Спробуйте за 10 хвилин.' : 'Невірний телефон або пароль.');
  }

  return (
    <form className="stack" style={{ gap: 14, maxWidth: 420 }} onSubmit={onSubmit}>
      <label className="stack" style={{ gap: 6 }}>
        <span className="muted" style={{ fontSize: 14 }}>Телефон</span>
        <input className="input" name="phone" type="tel" autoComplete="username" placeholder="+380 __ ___ __ __" required />
      </label>
      <label className="stack" style={{ gap: 6 }}>
        <span className="muted" style={{ fontSize: 14 }}>Пароль</span>
        <input className="input" name="password" type="password" autoComplete="current-password" required />
      </label>
      {state === 'error' && (
        <p role="alert" style={{ color: '#9b2c2c', margin: 0, fontSize: 14 }}>
          {error}
        </p>
      )}
      <button className="btn btn-primary" type="submit" disabled={state === 'sending'}>
        {state === 'sending' ? 'Входимо…' : 'Увійти'}
      </button>
    </form>
  );
}

export function AgentLogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      className="btn btn-outline btn-sm"
      onClick={async () => {
        await fetch('/api/agent/logout', { method: 'POST' }).catch(() => null);
        router.refresh();
      }}
    >
      Вийти
    </button>
  );
}
