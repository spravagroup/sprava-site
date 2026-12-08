'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { Icon } from './Icon';

export type TeamPerson = {
  id: number | string;
  name: string;
  meta: string;
  photo: string | null;
  city: 'vin' | 'kyiv' | null;
  lead: boolean;
  agent: { count: number; href: string } | null;
};

const FILTERS = [
  ['all', 'Усі'],
  ['lead', 'Керівництво'],
  ['vin', 'Вінниця'],
  ['kyiv', 'Київ'],
] as const;

export function TeamGrid({ people }: { people: TeamPerson[] }) {
  const [f, setF] = useState<(typeof FILTERS)[number][0]>('all');
  const has = (k: string) => k === 'all' || people.some((p) => (k === 'lead' ? p.lead : p.city === k));
  const list = people.filter((p) => f === 'all' || (f === 'lead' ? p.lead : p.city === f));
  return (
    <div className="stack" style={{ gap: 32 }}>
      <div className="seg team-seg" role="tablist" aria-label="Фільтр команди">
        {FILTERS.filter(([k]) => has(k)).map(([k, label]) => (
          <button key={k} type="button" role="tab" aria-selected={f === k} onClick={() => setF(k)}>
            {label}
          </button>
        ))}
      </div>
      <ul className="people">
        {list.map((p) => {
          const inner = (
            <>
              <span className="person-ph">
                {p.photo ? <Image src={p.photo} alt={p.name} fill sizes="(max-width: 720px) 50vw, 280px" /> : <Icon name="user" size={56} stroke={1.5} />}
                {p.agent && (
                  <span className="person-bar">
                    Об&apos;єкти агента ({p.agent.count}) <span aria-hidden="true">→</span>
                  </span>
                )}
              </span>
              <span className="person-b">
                <b>{p.name}</b>
                <span>{p.meta}</span>
              </span>
            </>
          );
          return (
            <li key={p.id}>
              {p.agent ? (
                <Link href={p.agent.href} className="person">
                  {inner}
                </Link>
              ) : (
                <div className="person">{inner}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
