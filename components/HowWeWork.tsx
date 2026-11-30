'use client';
import Link from 'next/link';
import { useState } from 'react';
import { STEPS } from '@/data/content';
import { ConsultButton } from './Consult';
import { Icon } from './Icon';

export function HowWeWork() {
  const [mode, setMode] = useState<'sell' | 'buy'>('sell');
  const data = STEPS[mode];
  return (
    <section id="how" className="section" aria-labelledby="how-title">
      <div className="wrap stack" style={{ gap: 40 }}>
        <div className="stack" style={{ gap: 20, alignItems: 'flex-start' }}>
          <p className="eyebrow">Як ми працюємо</p>
          <h2 id="how-title" className="h2">
            {data.title}
          </h2>
          <div className="seg" role="tablist" aria-label="Оберіть сценарій">
            {(
              [
                ['sell', 'Я продаю'],
                ['buy', 'Я купую'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={mode === k}
                aria-controls="how-steps"
                onClick={() => setMode(k)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <ol id="how-steps" role="tabpanel" className="steps">
          {data.steps.map(([t, d], i) => (
            <li key={t}>
              <span className="steps-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="steps-t">{t}</span>
              <span className="steps-d">{d}</span>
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
