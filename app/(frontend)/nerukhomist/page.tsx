import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ConsultButton } from '@/components/Consult';
import { FilterForm } from '@/components/FilterForm';
import { Icon, Mark } from '@/components/Icon';
import { OfferCard } from '@/components/OfferCard';
import { getGlobal, seoMetadata } from '@/lib/cms';
import { getOffers } from '@/lib/feed';
import { applyFilters, findByNumber, objectNumber, parseFilters, toQuery } from '@/lib/filter';

export const revalidate = 900;

export const generateMetadata = () =>
  seoMetadata('catalog', {
    title: 'Пошук нерухомості у Вінниці та Києві',
    description: 'Квартири, будинки, ділянки та комерційна нерухомість від SPRAVA Property Group. Пошук за номером об’єкта, містом і типом.',
    canonical: '/nerukhomist',
  });

const PER_PAGE = 24;
const CITY_TABS = [
  ['all', 'Усі міста'],
  ['vin', 'Вінниця і область'],
  ['kyiv', 'Київ і область'],
] as const;

const KIND_CHIPS = [
  ['all', 'Усі'],
  ['flat', 'Квартири'],
  ['house', 'Будинки'],
  ['land', 'Ділянки'],
  ['commercial', 'Комерція'],
  ['garage', 'Гаражі'],
] as const;

function plural(n: number) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return "об'єкт";
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return "об'єкти";
  return "об'єктів";
}

export default async function Catalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const f = parseFilters(await searchParams);
  const [all, g] = await Promise.all([getOffers(), getGlobal('catalog')]);

  // Agents paste the CRM number, often with dashes or spaces: any number that points at an object
  // opens it straight away, whatever the other filters say.
  const num = objectNumber(f.q);
  const hit = num ? findByNumber(all, num) : undefined;
  if (hit) redirect(`/nerukhomist/${hit.id}`);

  const list = applyFilters(all, f);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(f.page, pages);
  const shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const base = applyFilters(all, { ...f, kind: 'all', page: 1 });
  const kinds = KIND_CHIPS.map(([k, l]) => ({ k, l, n: k === 'all' ? base.length : base.filter((o) => o.kind === k).length })).filter((x) => x.k === 'all' || x.n > 0);
  const total = all.filter((o) => o.deal === f.deal).length;

  return (
    <>
      <section className="dark cat-hero" aria-labelledby="catalog-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap stack" style={{ gap: 28, position: 'relative' }}>
          <div className="cat-head">
            <div className="stack" style={{ gap: 18 }}>
              <p className="eyebrow">Каталог</p>
              <h1 id="catalog-title" className="h1">
                {g.title}
              </h1>
            </div>
            <p className="cat-count">
              <b>{total}</b>
              <span>
                {plural(total)} {f.deal === 'rent' ? 'в оренду' : 'у продажу'}
                <br />
                Вінниця і Київ
              </span>
            </p>
          </div>
          <nav className="seg seg-dark" aria-label="Місто" style={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
            {CITY_TABS.map(([k, l]) => (
              <Link key={k} href={`/nerukhomist${toQuery({ ...f, city: k, page: 1 })}`} aria-current={f.city === k ? 'true' : undefined} scroll={false}>
                {l}
              </Link>
            ))}
          </nav>
          <FilterForm key={JSON.stringify(f)} f={f} />
        </div>
      </section>

      <section className="section cat-results" aria-label="Результати пошуку">
        <div className="wrap stack" style={{ gap: 28 }}>
          {f.agent && (
            <div className="agent-filter">
              <span>
                Об&apos;єкти агента: <strong>{f.agent}</strong>
              </span>
              <Link href={`/nerukhomist${toQuery({ ...f, agent: '', page: 1 })}`} scroll={false}>
                Показати всі об&apos;єкти
              </Link>
            </div>
          )}
          <div className="cat-bar">
            <nav className="kind-chips" aria-label="Тип об'єкта">
              {kinds.map((x) => (
                <Link key={x.k} href={`/nerukhomist${toQuery({ ...f, kind: x.k, page: 1 })}`} aria-current={f.kind === x.k ? 'true' : undefined} scroll={false}>
                  {x.l} <span>{x.n}</span>
                </Link>
              ))}
            </nav>
            <p className="muted" aria-live="polite" style={{ margin: 0 }}>
              Знайдено <b style={{ color: 'var(--graphite)' }}>{list.length}</b> {plural(list.length)}
            </p>
          </div>
          {shown.length > 0 ? (
            <div className="grid-cards">
              {shown.map((o, i) => (
                <OfferCard key={o.id} o={o} priority={i < 3} />
              ))}
            </div>
          ) : (
            <div className="form-panel lime-panel" style={{ padding: 48 }}>
              <Mark className="fp-mark" color="var(--forest)" />
              <div className="stack" style={{ gap: 16, alignItems: 'flex-start', position: 'relative', maxWidth: 640 }}>
                <h2 className="h2" style={{ fontSize: 'clamp(28px, 3vw, 40px)' }}>
                  {g.emptyTitle}
                </h2>
                <p style={{ margin: 0 }}>{g.emptyText}</p>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                  <ConsultButton className="btn btn-primary">Підібрати варіанти</ConsultButton>
                  <Link href="/nerukhomist" className="btn btn-white">
                    Скинути фільтри
                  </Link>
                </div>
              </div>
            </div>
          )}
          {pages > 1 && (
            <nav aria-label="Сторінки" className="pager">
              {page > 1 && (
                <Link href={`/nerukhomist${toQuery({ ...f, page: page - 1 })}`} aria-label="Попередня сторінка">
                  ←
                </Link>
              )}
              {pageList(page, pages).map((p, i) =>
                p === 0 ? (
                  <span key={`gap${i}`} className="pager-gap">
                    …
                  </span>
                ) : (
                  <Link key={p} href={`/nerukhomist${toQuery({ ...f, page: p })}`} aria-current={p === page ? 'page' : undefined}>
                    {p}
                  </Link>
                ),
              )}
              {page < pages && (
                <Link href={`/nerukhomist${toQuery({ ...f, page: page + 1 })}`} aria-label="Наступна сторінка">
                  →
                </Link>
              )}
            </nav>
          )}
        </div>
      </section>

      {shown.length > 0 && (
        <section className="wrap section" style={{ paddingTop: 0 }} aria-label="Підбір">
          <div className="closing-panel">
            <Mark className="cp-mark" color="var(--forest)" />
            <h2 className="h2">
              Не знайшли свій варіант?
              <span style={{ display: 'block' }}>Підберемо під ваш запит.</span>
            </h2>
            <ConsultButton className="btn btn-primary btn-lg btn-arrow">
              Залишити запит{' '}
              <span className="arr">
                <Icon name="arrow" size={18} />
              </span>
            </ConsultButton>
          </div>
        </section>
      )}
    </>
  );
}

/** 1 … 4 5 [6] 7 8 … 23 — 0 marks a gap. */
function pageList(cur: number, total: number) {
  const keep = new Set([1, total, cur - 2, cur - 1, cur, cur + 1, cur + 2].filter((p) => p >= 1 && p <= total));
  const sorted = [...keep].sort((a, b) => a - b);
  const out: number[] = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(0);
    out.push(p);
  });
  return out;
}
