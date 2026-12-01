'use client';
import { useState } from 'react';
import { LeadForm } from './LeadForm';

export type Goal = { key: string; label: string; title: string; button: string };

export function ExclusiveForm({ goals }: { goals: Goal[] }) {
  const [key, setKey] = useState(goals[0]?.key ?? 'sell');
  const cur = goals.find((g) => g.key === key) ?? goals[0];
  if (!cur) return null;
  return (
    <div className="excl-form dark">
      <h2 style={{ fontSize: 26, letterSpacing: '-0.04em' }}>{cur.title}</h2>
      <LeadForm kind="exclusive" submitLabel={cur.button} dark extra={{ goal: cur.label || cur.key }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
          <legend className="field" style={{ marginBottom: 8 }}>
            Мені потрібно
          </legend>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {goals.map((g) => (
              <label key={g.key} className={`goal${key === g.key ? ' on' : ''}`}>
                <input type="radio" name="goal" value={g.key} checked={key === g.key} onChange={() => setKey(g.key)} className="sr-only" />
                {g.label}
              </label>
            ))}
          </div>
        </fieldset>
      </LeadForm>
    </div>
  );
}
