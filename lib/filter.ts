import type { Kind, Offer } from './feed';

export type Filters = {
  city: 'all' | 'vin' | 'kyiv';
  deal: 'sale' | 'rent';
  kind: 'all' | Kind;
  rooms: 'all' | '1' | '2' | '3';
  min: number | null;
  max: number | null;
  q: string;
  sort: 'new' | 'cheap' | 'expensive';
  page: number;
  /** Agent name exactly as in LigaPro: only this agent's objects (the phone is shared with unnamed objects, so it can't be the key). */
  agent: string;
};

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
const pick = <T extends string>(v: string, allowed: readonly T[], fallback: T): T => (allowed.includes(v as T) ? (v as T) : fallback);
const n = (v: string) => {
  const x = Number(v.replace(/\D/g, ''));
  return v && Number.isFinite(x) && x > 0 ? x : null;
};

export function parseFilters(sp: SP): Filters {
  return {
    city: pick(one(sp.city), ['all', 'vin', 'kyiv'] as const, 'all'),
    deal: pick(one(sp.deal), ['sale', 'rent'] as const, 'sale'),
    kind: pick(one(sp.kind), ['all', 'flat', 'house', 'land', 'commercial', 'garage'] as const, 'all'),
    rooms: pick(one(sp.rooms), ['all', '1', '2', '3'] as const, 'all'),
    min: n(one(sp.min)),
    max: n(one(sp.max)),
    q: one(sp.q).trim().slice(0, 60),
    sort: pick(one(sp.sort), ['new', 'cheap', 'expensive'] as const, 'new'),
    page: Math.max(1, Math.min(100, Number(one(sp.page)) || 1)),
    agent: one(sp.agent).trim().slice(0, 80),
  };
}

/**
 * An object number as pasted from the CRM: digits with any separators ("213-417-095", "№ 213 417 095").
 * Returns the digits, or null when the query has letters or too few digits to be a number.
 */
export function objectNumber(q: string): string | null {
  if (/[\p{L}]/u.test(q)) return null;
  const digits = q.replace(/\D/g, '');
  return digits.length >= 6 && digits.length <= 24 ? digits : null;
}

/** The object a pasted number points at: the exact id, or an id inside a longer number. */
export function findByNumber<T extends { id: string }>(all: T[], digits: string): T | undefined {
  return all.find((o) => o.id === digits) ?? all.find((o) => o.id.length >= 6 && digits.includes(o.id));
}

export function applyFilters(all: Offer[], f: Filters) {
  const q = f.q.toLowerCase();
  const num = objectNumber(f.q);
  let list = all.filter((o) => {
    if (f.city !== 'all' && o.region !== f.city) return false;
    if (f.agent && o.agent.name !== f.agent) return false;
    if (o.deal !== f.deal) return false;
    if (f.kind !== 'all' && o.kind !== f.kind) return false;
    if (f.rooms !== 'all') {
      const r = o.rooms ?? 0;
      if (f.rooms === '3' ? r < 3 : r !== Number(f.rooms)) return false;
    }
    // Price range is in US dollars; objects priced in another currency drop out only when a range is set.
    if ((f.min || f.max) && o.currency !== 'USD') return false;
    if (f.min && o.price < f.min) return false;
    if (f.max && o.price > f.max) return false;
    if (num) {
      if (o.id !== num && !num.includes(o.id)) return false;
    } else if (q && !`${o.id} ${o.title} ${o.locality} ${o.district} ${o.address}`.toLowerCase().includes(q)) return false;
    return true;
  });
  if (f.sort !== 'new') {
    list = [...list].sort((a, b) => (f.sort === 'cheap' ? a.price - b.price : b.price - a.price));
  }
  return list;
}

export function toQuery(f: Partial<Filters>) {
  const p = new URLSearchParams();
  if (f.city && f.city !== 'all') p.set('city', f.city);
  if (f.agent) p.set('agent', f.agent);
  if (f.deal && f.deal !== 'sale') p.set('deal', f.deal);
  if (f.kind && f.kind !== 'all') p.set('kind', f.kind);
  if (f.rooms && f.rooms !== 'all') p.set('rooms', f.rooms);
  if (f.min) p.set('min', String(f.min));
  if (f.max) p.set('max', String(f.max));
  if (f.q) p.set('q', f.q);
  if (f.sort && f.sort !== 'new') p.set('sort', f.sort);
  if (f.page && f.page > 1) p.set('page', String(f.page));
  const s = p.toString();
  return s ? `?${s}` : '';
}
