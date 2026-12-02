import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { AgentShareBar, RememberAgent } from '@/components/AgentShare';
import { Icon } from '@/components/Icon';
import { LeadForm } from '@/components/LeadForm';
import { CopyId, Gallery, ShareButton } from '@/components/ObjectActions';
import { KIND_LABEL, getOffer, getOffers, type Offer } from '@/lib/feed';
import { dateUk, m2, place, price, pricePerM2, shortTitle, sotky } from '@/lib/format';
import { getAgentProfile, getOffices, getSettings, mediaUrl, officeForRegion } from '@/lib/cms';
import { SITE, phonePretty, telHref, viberHref } from '@/lib/site';
import { REF_COOKIE, agentFromCode } from '@/lib/agent-session';

export const revalidate = 900;

type P = { params: Promise<{ id: string }>; searchParams?: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const o = await getOffer((await params).id);
  if (!o) return { title: "Об'єкт не знайдено" };
  const t = `${shortTitle(o)}, ${o.locality} — ${price(o)}`;
  return {
    title: t,
    description: (o.paragraphs.join(' ') || o.title).slice(0, 160),
    alternates: { canonical: `/nerukhomist/${o.id}` },
    openGraph: { title: t, images: o.images.slice(0, 1) },
  };
}

function specs(o: Offer): [string, string][] {
  const rows: [string, string | false | null | undefined][] = [
    ['Угода', o.deal === 'rent' ? 'Оренда' : 'Продаж'],
    ['Тип', KIND_LABEL[o.kind]],
    ['Населений пункт', o.locality],
    ['Район', o.district],
    ['Адреса', o.address],
    ['Кімнат', o.rooms ? `${o.rooms}${o.roomsType ? `, ${o.roomsType}` : ''}` : null],
    ['Загальна площа', m2(o.area)],
    ['Житлова', m2(o.living)],
    ['Кухня', m2(o.kitchen)],
    ['Ділянка', sotky(o.lot)],
    ['Поверх', o.floor && o.floors ? `${o.floor} з ${o.floors}` : o.floors ? `${o.floors} пов.` : null],
    ['Санвузол', o.bathroom],
    ['Балкон', o.balcony],
    ['Новобудова', o.newBuild && 'Так'],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1]));
}

export default async function ObjectPage({ params, searchParams }: P) {
  const [o, s, offices] = await Promise.all([getOffer((await params).id), getSettings(), getOffices()]);
  if (!o) notFound();
  const title = shortTitle(o);

  // A client who came by an agent's link (?a=code, remembered in a cookie) sees that agent's contacts,
  // whoever the object belongs to in the CRM.
  const a = (await searchParams)?.a;
  const linkCode = typeof a === 'string' ? a : undefined;
  const ref = await agentFromCode(linkCode ?? (await cookies()).get(REF_COOKIE)?.value);

  const agentName = ref ? ref.name : o.agent.name;
  const agentPhone = ref ? ref.phone || s.phone : (o.agent.name && o.agent.phone) || s.phone;
  const profile = ref ?? (o.agent.name && o.agent.phone ? await getAgentProfile(o.agent.phone) : null);
  const agentPhoto = mediaUrl(profile?.photo, 'card');
  const agentObjects = !ref && o.agent.name ? (await getOffers()).filter((x) => x.deal === o.deal && x.agent.name === o.agent.name).length : 0;
  const office = officeForRegion(offices, o.region);
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: o.title,
    url: `${SITE.url}/nerukhomist/${o.id}`,
    image: o.images.slice(0, 5),
    datePosted: o.updated,
    offers: { '@type': 'Offer', price: o.price, priceCurrency: o.currency },
  };

  return (
    <article className="section" style={{ paddingTop: 32 }}>
      <div className="wrap stack" style={{ gap: 28 }}>
        <nav aria-label="Навігація" className="crumbs">
          <Link href="/nerukhomist">
            <Icon name="back" size={16} /> Пошук нерухомості
          </Link>
          <span aria-hidden="true">/</span>
          <span>{o.locality}</span>
        </nav>

        {ref && linkCode && <RememberAgent code={linkCode} />}
        <AgentShareBar objectId={o.id} title={`${title} — ${price(o)}`} />

        <header className="obj-head">
          <div className="stack" style={{ gap: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
              <CopyId id={o.id} />
              {dateUk(o.updated) && <span className="muted" style={{ fontSize: 14 }}>Оновлено {dateUk(o.updated)}</span>}
            </div>
            <h1 className="h2" style={{ fontSize: 'clamp(28px, 3vw, 42px)' }}>
              {title}
            </h1>
            <p className="muted" style={{ margin: 0, display: 'flex', gap: 6, alignItems: 'center' }}>
              <Icon name="pin" size={16} /> {place(o)}
            </p>
          </div>
          <ShareButton title={`${title} — ${price(o)}`} />
        </header>

        <div className="obj-grid">
          <div className="stack" style={{ gap: 40, minWidth: 0 }}>
            <Gallery images={o.images} alt={title} />

            <section aria-labelledby="specs-title" className="stack" style={{ gap: 16 }}>
              <h2 id="specs-title" style={{ fontSize: 26, letterSpacing: '-0.04em' }}>
                Характеристики
              </h2>
              <dl className="specs">
                {specs(o).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {o.paragraphs.length > 0 && (
              <section aria-labelledby="desc-title" className="stack" style={{ gap: 16 }}>
                <h2 id="desc-title" style={{ fontSize: 26, letterSpacing: '-0.04em' }}>
                  Опис
                </h2>
                <div className="desc">
                  <p style={{ fontWeight: 500 }}>{o.title}</p>
                  {o.paragraphs.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="obj-side">
            <div className="obj-card">
              <span className="card-price" style={{ fontSize: 34 }}>
                {price(o)}
              </span>
              {pricePerM2(o) && <span className="muted" style={{ fontSize: 14 }}>{pricePerM2(o)}</span>}
              <hr />
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                {agentPhoto ? (
                  <span className="avatar avatar-photo" aria-hidden="true">
                    <Image src={agentPhoto} alt="" fill sizes="56px" />
                  </span>
                ) : (
                  <span className="avatar" aria-hidden="true">
                    {(agentName || 'SPRAVA')
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)}
                  </span>
                )}
                <span className="stack" style={{ gap: 2 }}>
                  <span className="muted" style={{ fontSize: 13 }}>{ref ? 'Ваш агент' : 'Агент об\u2019єкта'}</span>
                  <span style={{ fontWeight: 500 }}>{agentName || 'Менеджер SPRAVA'}</span>
                  {agentPhone && <span className="muted" style={{ fontSize: 14 }}>{phonePretty(agentPhone)}</span>}
                  {agentObjects > 1 && (
                    <Link href={`/nerukhomist?agent=${encodeURIComponent(o.agent.name)}${o.deal === 'rent' ? '&deal=rent' : ''}`} style={{ fontSize: 14 }}>
                      Усі об&apos;єкти агента ({agentObjects})
                    </Link>
                  )}
                </span>
              </div>
              {agentPhone && (
                <div className="stack" style={{ gap: 10 }}>
                  <a className="btn btn-primary btn-block" href={telHref(agentPhone)} data-track="phone">
                    <Icon name="phone" size={18} /> Зателефонувати
                  </a>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {s.viber && (
                      <a className="btn btn-outline" style={{ flex: 1 }} href={viberHref(s.viber)} data-track="viber">
                        <Icon name="viber" size={18} /> Viber
                      </a>
                    )}
                    {s.telegram && (
                      <a className="btn btn-outline" style={{ flex: 1 }} href={s.telegram} target="_blank" rel="noopener" data-track="telegram">
                        <Icon name="tg" size={18} /> Telegram
                      </a>
                    )}
                  </div>
                </div>
              )}
              <hr />
              <h2 style={{ fontSize: 18, letterSpacing: '-0.02em' }}>Замовити зворотний дзвінок</h2>
              <LeadForm kind="callback" objectId={o.id} submitLabel="Передзвоніть мені" extra={ref ? { agentRef: ref.name } : undefined} />
            </div>
            {office && (
              <p className="muted" style={{ fontSize: 14, margin: '12px 4px 0' }}>
                Офіс: {office.city}, {office.address}
              </p>
            )}
          </aside>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </article>
  );
}
