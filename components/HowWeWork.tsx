'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ConsultButton } from './Consult';
import { Icon } from './Icon';

type Step = { title: string; text?: string | null };
type Data = { eyebrow?: string | null; sell: { title: string; steps: Step[] }; buy: { title: string; steps: Step[] } };

export function HowWeWork({ data }: { data: Data }) {
  const [mode, setMode] = useState<'sell' | 'buy'>('sell');
  const cur = data[mode];
  return (
    <section id="how" className="section pale" aria-labelledby="how-title">
      <div className="wrap stack" style={{ gap: 48 }}>
        <div className="how-head">
          <div className="stack" style={{ gap: 16 }}>
            {data.eyebrow && <p className="eyebrow">{data.eyebrow}</p>}
            <h2 id="how-title" className="h2">
              {cur.title}
            </h2>
          </div>
          <div className="seg" role="tablist" aria-label="Оберіть сценарій">
            {(
              [
                ['sell', 'Продаж'],
                ['buy', 'Купівля'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={mode === k} aria-controls="how-steps" onClick={() => setMode(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <ol id="how-steps" role="tabpanel" className="tiles5">
          {cur.steps.map((s, i) => (
            <li key={s.title + i}>
              <span className="n">{String(i + 1).padStart(2, '0')}</span>
              <span className="t">{s.title}</span>
              {s.text && <span className="d">{s.text}</span>}
            </li>
          ))}
        </ol>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <ConsultButton className="btn btn-primary btn-arrow">
            Безкоштовна консультація{' '}
            <span className="arr">
              <Icon name="arrow" size={18} />
            </span>
          </ConsultButton>
          {mode === 'buy' && (
            <Link href="/nerukhomist" className="btn btn-outline" style={{ minHeight: 60 }}>
              Пошук нерухомості <Icon name="arrow" size={18} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
