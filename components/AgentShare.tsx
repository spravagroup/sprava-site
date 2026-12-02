'use client';

import { useEffect, useState } from 'react';
import { Icon } from './Icon';

/**
 * Shown on an object page only to a signed-in agent: copies (or shares) the object's link with the
 * agent's code, so the client sees this agent's contacts instead of the agent the object belongs to.
 */
export function AgentShareBar({ objectId, title }: { objectId: string; title: string }) {
  const [me, setMe] = useState<{ name: string; code: string } | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    fetch('/api/agent/me', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d?.ok && setMe({ name: d.name, code: d.code }))
      .catch(() => {});
  }, []);

  if (!me) return null;
  const url = `${location.origin}/nerukhomist/${objectId}?a=${me.code}`;

  return (
    <div className="agent-bar" role="region" aria-label="Панель агента">
      <span>
        Ви увійшли як <strong>{me.name}</strong>. Клієнт побачить ваші контакти.
      </span>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={async () => {
          if (navigator.share) {
            try {
              await navigator.share({ title, url });
              return;
            } catch {
              return;
            }
          }
          try {
            await navigator.clipboard.writeText(url);
            setDone(true);
            setTimeout(() => setDone(false), 2000);
          } catch {
            prompt('Скопіюйте посилання:', url);
          }
        }}
      >
        <Icon name="share" size={18} /> {done ? 'Посилання скопійовано' : 'Надіслати від себе'}
      </button>
    </div>
  );
}

/** Remembers the agent from a client's link, so the next objects they open show the same agent. */
export function RememberAgent({ code }: { code: string }) {
  useEffect(() => {
    document.cookie = `sprava_ref=${code}; path=/; max-age=${30 * 86400}; samesite=lax`;
  }, [code]);
  return null;
}
