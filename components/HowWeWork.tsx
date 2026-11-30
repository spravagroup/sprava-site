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
    <section id="how" className="section" aria-labelledby="how-title">
      <div className="wrap stack" style={{ gap: 40 }}>
        <div className="stack" style={{ gap: 20, alignItems: 'flex-start' }}>
          {data.eyebrow && <p className="eyebrow">{data.eyebrow}</p>}
          <h2 id="how-title" className="h2">
            {cur.title}
          </h2>
          <div className="seg" role="tablist" aria-label="Оберіть сценарій">
            {(
              [
                ['sell', 'Я продаю'],
                ['buy', 'Я купую'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={mode === k} aria-controls="how-steps" onClick={() => setMode(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <ol id="how-steps" role="tabpanel" className="steps">
          {cur.steps.map((s, i) => (
            <li key={s.title + i}>
              <span className="steps-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="steps-t">{s.title}</span>
              {s.text && <span className="steps-d">{s.text}</span>}
            </li>
          ))}
        </ol>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <ConsultButton />
          {mode === 'buy' && (
            <Link href="/nerukhomist" className="btn btn-outline">
              Пошук нерухомості <Icon name="arrow" size={18} />
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
