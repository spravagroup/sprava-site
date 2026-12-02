'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function AgentLoginForm() {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'sending' | 'error'>('idle');
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);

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
        <span style={{ position: 'relative', display: 'block' }}>
          <input
            className="input"
            name="password"
            type={show ? 'text' : 'password'}
            autoComplete="current-password"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            required
            style={{ paddingRight: 110 }}
          />
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-pressed={show}
            style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', border: 0, background: 'none', color: 'var(--forest)', fontSize: 14, fontWeight: 500, padding: '8px 10px', cursor: 'pointer' }}
          >
            {show ? 'Сховати' : 'Показати'}
          </button>
        </span>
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
