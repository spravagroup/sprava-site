import { KIND_LABEL, type Offer } from './feed';

const SYMBOL: Record<string, string> = { USD: '$', EUR: '€', UAH: '₴' };
const fmt = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 0 });
const fmt1 = new Intl.NumberFormat('uk-UA', { maximumFractionDigits: 1 });

export function price(o: Pick<Offer, 'price' | 'currency' | 'period'>) {
  if (!o.price) return 'Ціна за запитом';
  const s = SYMBOL[o.currency];
  const v = fmt.format(o.price);
  const p = s === '₴' ? `${v} ₴` : `${s ?? o.currency} ${v}`;
  return o.period ? `${p} / міс.` : p;
}

export function pricePerM2(o: Offer) {
  if (!o.price || !o.area || o.period || o.kind === 'land') return '';
  const s = SYMBOL[o.currency] ?? o.currency;
  return `≈ ${s} ${fmt.format(o.price / o.area)} за м²`;
}

export const m2 = (v: number | null) => (v ? `${fmt1.format(v)} м²` : '');
export const sotky = (v: number | null) => (v ? `${fmt1.format(v)} сот.` : '');

export function shortTitle(o: Offer) {
  const area = o.area ? `, ${fmt1.format(o.area)} м²` : '';
  if (o.kind === 'flat' && o.rooms) return `${o.rooms}-кімн. квартира${area}`;
  if (o.kind === 'land' && o.lot) return `Ділянка, ${sotky(o.lot)}`;
  return `${KIND_LABEL[o.kind]}${area}`;
}

export function place(o: Offer) {
  return [o.locality, o.district, o.address].filter(Boolean).join(' · ');
}

export function floorLine(o: Offer) {
  if (o.floor && o.floors) return o.kind === 'house' ? `${o.floors} пов.` : `${o.floor}/${o.floors} поверх`;
  if (o.kind === 'house' && o.lot) return `Ділянка ${sotky(o.lot)}`;
  return '';
}

export function dateUk(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
}
