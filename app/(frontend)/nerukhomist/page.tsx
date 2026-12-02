import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ConsultButton } from '@/components/Consult';
import { FilterForm } from '@/components/FilterForm';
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

  return (
    <section className="section" style={{ paddingTop: 56 }} aria-labelledby="catalog-title">
      <div className="wrap stack" style={{ gap: 28 }}>
        <div className="stack" style={{ gap: 16 }}>
          <p className="eyebrow">Каталог</p>
          <h1 id="catalog-title" className="h2">
            {g.title}
          </h1>
        </div>
        <nav className="seg" aria-label="Місто" style={{ alignSelf: 'flex-start', flexWrap: 'wrap' }}>
          {CITY_TABS.map(([k, l]) => (
            <Link key={k} href={`/nerukhomist${toQuery({ ...f, city: k, page: 1 })}`} aria-current={f.city === k ? 'true' : undefined} scroll={false}>
              {l}
            </Link>
          ))}
        </nav>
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
        <FilterForm key={JSON.stringify(f)} f={f} />
        <p className="muted" aria-live="polite" style={{ margin: 0 }}>
          Знайдено {list.length} {plural(list.length)}
        </p>
        {shown.length > 0 ? (
          <div className="grid-cards">
            {shown.map((o, i) => (
              <OfferCard key={o.id} o={o} priority={i < 3} />
            ))}
          </div>
        ) : (
          <div className="pale" style={{ borderRadius: 'var(--radius)', padding: 40 }}>
            <div className="stack" style={{ gap: 16, alignItems: 'flex-start' }}>
              <h2 style={{ fontSize: 26, letterSpacing: '-0.04em' }}>{g.emptyTitle}</h2>
              <p style={{ margin: 0, color: 'var(--body)', maxWidth: 560 }}>
                {g.emptyText}
              </p>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <ConsultButton />
                <Link href="/nerukhomist" className="btn btn-outline">
                  Скинути фільтри
                </Link>
              </div>
            </div>
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="Сторінки" className="pager">
            {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
              <Link key={p} href={`/nerukhomist${toQuery({ ...f, page: p })}`} aria-current={p === page ? 'page' : undefined}>
                {p}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
