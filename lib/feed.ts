import 'server-only';
import { XMLParser } from 'fast-xml-parser';
import { readFile } from 'node:fs/promises';
import type { CityKey } from './site';

// LigaPro exports objects in the Yandex realty XML format. internal-id is the object's number in the CRM.
// The feed address is kept out of the code (it lists agents' contacts): set FEED_URL in Vercel.
const FEED_URL = process.env.FEED_URL ?? '';
const TTL_MS = 15 * 60 * 1000;

export type Deal = 'sale' | 'rent';
export type Kind = 'flat' | 'house' | 'land' | 'commercial' | 'garage' | 'other';

export type Offer = {
  id: string;
  deal: Deal;
  kind: Kind;
  region: CityKey | null;
  locality: string;
  district: string;
  address: string;
  lat: number | null;
  lng: number | null;
  price: number;
  currency: 'USD' | 'UAH' | 'EUR' | string;
  period: string;
  images: string[];
  area: number | null;
  living: number | null;
  kitchen: number | null;
  lot: number | null;
  rooms: number | null;
  roomsType: string;
  floor: number | null;
  floors: number | null;
  balcony: string;
  bathroom: string;
  newBuild: boolean;
  title: string;
  paragraphs: string[];
  agent: { name: string; phone: string; email: string };
  updated: string;
};

export const KIND_LABEL: Record<Kind, string> = {
  flat: 'Квартира',
  house: 'Будинок',
  land: 'Ділянка',
  commercial: 'Комерція',
  garage: 'Гараж',
  other: "Об'єкт",
};

const KIND: Record<string, Kind> = {
  квартира: 'flat',
  комната: 'flat',
  дом: 'house',
  'часть дома': 'house',
  таунхаус: 'house',
  дача: 'house',
  участок: 'land',
  'земельный участок': 'land',
  коммерческая: 'commercial',
  гараж: 'garage',
};

// The CRM writes place names in Russian; the site is in Ukrainian.
const PLACE: Record<string, string> = {
  Винница: 'Вінниця',
  Киев: 'Київ',
  'Винницкие Хутора': 'Вінницькі Хутори',
  Агрономичне: 'Агрономічне',
  Зарванцы: 'Зарванці',
  Бохоники: 'Бохоники',
  Стрижавка: 'Стрижавка',
  Якушенцы: 'Якушинці',
  'Лука -Мелешковская': 'Лука-Мелешківська',
  'Лука-Мелешковская': 'Лука-Мелешківська',
  Березина: 'Березина',
  Щитки: 'Щітки',
  Лысогора: 'Лисогора',
  Бершадь: 'Бершадь',
  Пуховка: 'Пухівка',
  Обуховский: 'Обухівський район',
  'Медвежее Ушко': "Ведмеже Вушко",
  Славное: 'Славне',
  Барсуки: 'Барсуки',
  Литинка: 'Літинка',
  Ксаверовка: 'Ксаверівка',
  Бучанський: 'Бучанський район',
  Вышгород: 'Вишгород',
  Зазимье: "Зазим'я",
  Літин: 'Літин',
  Петровское: 'Петрівське',
  Осещина: 'Осещина',
  Сокиринцы: 'Сокиринці',
  Сосонка: 'Сосонка',
  Майдан: 'Майдан',
  Писаревка: 'Писарівка',
  Стадница: 'Стадниця',
  Парпуровцы: 'Парпурівці',
  Гавришовка: 'Гавришівка',
};

// Kyiv districts only: the Vinnytsia districts in the CRM use old names, so the site shows the address instead.
const KYIV_DISTRICT: Record<string, string> = {
  Святошинский: 'Святошинський',
  Подольский: 'Подільський',
  Соломенский: "Солом'янський",
  Голосеевский: 'Голосіївський',
  Днепровский: 'Дніпровський',
  Печерский: 'Печерський',
  Дарницкий: 'Дарницький',
  Оболонский: 'Оболонський',
  Шевченковский: 'Шевченківський',
  Деснянский: 'Деснянський',
};

const BALCONY: Record<string, string> = {
  балкон: 'Балкон',
  лоджия: 'Лоджія',
  'балкон + лоджия': 'Балкон і лоджія',
  терраса: 'Тераса',
};
const BATHROOM: Record<string, string> = {
  совмещенный: 'Суміщений',
  раздельный: 'Роздільний',
  'раздельный + совмещенный': 'Роздільний і суміщений',
};
const ROOMS_TYPE: Record<string, string> = { разд: 'роздільні', смеж: 'суміжні', 'см/рз': 'суміжно-роздільні' };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  parseTagValue: false,
  trimValues: true,
  isArray: (name) => name === 'offer' || name === 'image',
});

const num = (v: unknown): number | null => {
  if (v === undefined || v === null || v === '') return null;
  const n = Number(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const str = (v: unknown) => (v === undefined || v === null ? '' : String(v).trim());
const space = (v: any) => num(v?.value);

function cleanText(t: string) {
  return t
    .replace(/&?#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/­/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/ (²)/g, '$1');
}

function normalize(o: any): Offer | null {
  const id = str(o['internal-id']);
  if (!id) return null;
  const loc = o.location ?? {};
  const regionRaw = str(loc.region);
  const region: CityKey | null = regionRaw.startsWith('Винниц') ? 'vin' : regionRaw.startsWith('Киев') ? 'kyiv' : null;
  const localityRaw = str(loc['locality-name']);
  const locality = PLACE[localityRaw] ?? localityRaw;
  const districtRaw = str(loc['sub-locality-name']);
  const district = locality === 'Київ' ? KYIV_DISTRICT[districtRaw] ?? '' : '';
  const desc = cleanText(str(o.description));
  const lines = desc.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const title = cleanText(str(o.title)) || lines[0] || KIND_LABEL[KIND[str(o.category).toLowerCase()] ?? 'other'];
  const paragraphs = lines[0] === title ? lines.slice(1) : lines;
  const agent = o['sales-agent'] ?? {};
  return {
    id,
    deal: str(o.type) === 'аренда' ? 'rent' : 'sale',
    kind: KIND[str(o.category).toLowerCase()] ?? 'other',
    region,
    locality,
    district,
    address: str(loc.address),
    lat: num(loc.latitude),
    lng: num(loc.longitude),
    price: num(o.price?.value) ?? 0,
    currency: str(o.price?.currency) || 'USD',
    period: str(o.price?.period),
    images: (o.image ?? []).map((i: any) => str(typeof i === 'object' ? i['#text'] : i)).filter(Boolean),
    area: space(o.area),
    living: space(o['living-space']),
    kitchen: space(o['kitchen-space']),
    lot: space(o['lot-area']),
    rooms: num(o.rooms),
    roomsType: ROOMS_TYPE[str(o['rooms-type'])] ?? '',
    floor: num(o.floor),
    floors: num(o['floors-total']),
    balcony: BALCONY[str(o.balcony)] ?? '',
    bathroom: BATHROOM[str(o['bathroom-unit'])] ?? '',
    newBuild: str(o['new-flat']) === '1',
    title,
    paragraphs,
    agent: { name: str(agent.name), phone: str(agent.phone), email: str(agent.email) },
    updated: str(o['last-update-date']) || str(o['creation-date']),
  };
}

let cache: { at: number; offers: Offer[] } | null = null;
let inflight: Promise<Offer[]> | null = null;

async function load(): Promise<Offer[]> {
  const xml = process.env.FEED_FILE
    ? await readFile(process.env.FEED_FILE, 'utf8')
    : !FEED_URL
      ? (() => {
          throw new Error('FEED_URL is not set');
        })()
      : await fetch(FEED_URL, { cache: 'no-store', signal: AbortSignal.timeout(20000) }).then((r) => {
        if (!r.ok) throw new Error(`Feed HTTP ${r.status}`);
        return r.text();
      });
  const data = parser.parse(xml);
  const raw: any[] = data?.['realty-feed']?.offer ?? [];
  const seen = new Set<string>();
  const offers: Offer[] = [];
  for (const r of raw) {
    const o = normalize(r);
    if (!o || seen.has(o.id)) continue; // one object per CRM number
    seen.add(o.id);
    offers.push(o);
  }
  offers.sort((a, b) => b.updated.localeCompare(a.updated));
  return offers;
}

/** All published objects. Objects removed from publication in the CRM drop out of the feed and so off the site. */
export async function getOffers(): Promise<Offer[]> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.offers;
  inflight ??= load()
    .then((offers) => {
      cache = { at: Date.now(), offers };
      return offers;
    })
    .catch((e) => {
      console.error('Feed load failed', e);
      if (cache) return cache.offers; // keep the last good copy
      throw e;
    })
    .finally(() => {
      inflight = null;
    });
  return inflight;
}

export async function getOffer(id: string) {
  return (await getOffers()).find((o) => o.id === id) ?? null;
}
