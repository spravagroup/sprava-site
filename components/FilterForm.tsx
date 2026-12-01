'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { Filters } from '@/lib/filter';
import { Icon } from './Icon';

const SELECTS: { name: keyof Filters; label: string; opts: [string, string][] }[] = [
  { name: 'deal', label: 'Угода', opts: [['sale', 'Продаж'], ['rent', 'Оренда']] },
  {
    name: 'kind',
    label: "Тип об'єкта",
    opts: [['all', 'Усі типи'], ['flat', 'Квартира'], ['house', 'Будинок'], ['land', 'Ділянка'], ['commercial', 'Комерція'], ['garage', 'Гараж']],
  },
  { name: 'rooms', label: 'Кімнат', opts: [['all', 'Будь-яка'], ['1', '1'], ['2', '2'], ['3', '3+']] },
  { name: 'sort', label: 'Сортування', opts: [['new', 'Спочатку нові'], ['cheap', 'Спочатку дешевші'], ['expensive', 'Спочатку дорожчі']] },
];

/** Plain GET form: works without JavaScript, selects apply at once when it is on. */
export function FilterForm({ f }: { f: Filters }) {
  const router = useRouter();
  const ref = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);

  function apply() {
    const fd = new FormData(ref.current!);
    const p = new URLSearchParams();
    for (const [k, v] of fd.entries()) {
      const s = String(v).trim();
      if (!s || s === 'all' || (k === 'deal' && s === 'sale') || (k === 'sort' && s === 'new')) continue;
      p.set(k, s);
    }
    const qs = p.toString();
    router.push(`/nerukhomist${qs ? `?${qs}` : ''}`, { scroll: false });
  }

  return (
    <form
      ref={ref}
      action="/nerukhomist"
      method="get"
      className="filters"
      onSubmit={(e) => {
        e.preventDefault();
        apply();
      }}
    >
      {f.city !== 'all' && <input type="hidden" name="city" value={f.city} />}
      {f.agent && <input type="hidden" name="agent" value={f.agent} />}
      <label className="field search">
        <span className="sr-only">Пошук за номером об&apos;єкта, вулицею або районом</span>
        <span className="search-box">
          <Icon name="search" size={18} />
          <input className="input" name="q" defaultValue={f.q} placeholder="№ об'єкта, напр. 213440913, вулиця чи район" inputMode="search" />
        </span>
      </label>
      <button type="button" className="btn btn-outline filters-toggle" aria-expanded={open} aria-controls="filters-more" onClick={() => setOpen((v) => !v)}>
        <Icon name="filter" size={18} /> Фільтри
      </button>
      <div id="filters-more" className={`filters-more${open ? ' open' : ''}`}>
        {SELECTS.map((s) => (
          <label key={s.name} className="field">
            {s.label}
            <select className="input" name={s.name} defaultValue={String(f[s.name])} onChange={apply}>
              {s.opts.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="field">
          Ціна від, $
          <input className="input" name="min" inputMode="numeric" defaultValue={f.min ?? ''} placeholder="30 000" />
        </label>
        <label className="field">
          Ціна до, $
          <input className="input" name="max" inputMode="numeric" defaultValue={f.max ?? ''} placeholder="150 000" />
        </label>
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>
          Показати
        </button>
      </div>
    </form>
  );
}
