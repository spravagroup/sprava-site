'use client';
import { useState } from 'react';
import { EXCLUSIVE } from '@/data/pages';
import { LeadForm } from './LeadForm';

const TITLES: Record<string, [string, string]> = {
  sell: ['Отримайте оцінку ціни і план продажу', 'Отримати оцінку'],
  buy: ['Підберемо об’єкт і перевіримо його', 'Почати підбір'],
  lease: ['Здамо вашу нерухомість надійному орендарю', 'Обговорити здачу'],
  rent: ['Знайдемо житло чи приміщення в оренду', 'Почати пошук'],
};

export function ExclusiveForm() {
  const [goal, setGoal] = useState<string>('sell');
  const [title, btn] = TITLES[goal];
  return (
    <div className="excl-form dark">
      <h2 style={{ fontSize: 26, letterSpacing: '-0.04em' }}>{title}</h2>
      <LeadForm kind="exclusive" submitLabel={btn} dark extra={{ goal }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field" style={{ marginBottom: 8 }}>
            Мені потрібно
          </legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {EXCLUSIVE.goals.map(([k, l]) => (
              <label key={k} className={`goal${goal === k ? ' on' : ''}`}>
                <input type="radio" name="goal" value={k} checked={goal === k} onChange={() => setGoal(k)} className="sr-only" />
                {l}
              </label>
            ))}
          </div>
        </fieldset>
      </LeadForm>
    </div>
  );
}
