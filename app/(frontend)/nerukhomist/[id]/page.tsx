import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { AgentShareBar, RememberAgent } from '@/components/AgentShare';
import { Icon, Mark } from '@/components/Icon';
import { LeadForm } from '@/components/LeadForm';
import { CopyId, ObjectBar, PhotoMosaic, ShareButton } from '@/components/ObjectActions';
import { OfferCard } from '@/components/OfferCard';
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

/** Up to four numbers that describe the object at a glance. */
function keyFacts(o: Offer): [string, string][] {
  const rows: [string, string | null][] = [
    ['площа', m2(o.area)],
    ['кімнат', o.rooms ? String(o.rooms) : null],
    ['поверх', o.floor && o.floors ? `${o.floor} з ${o.floors}` : o.floors ? `${o.floors} пов.` : null],
    ['ділянка', sotky(o.lot)],
    ['кухня', m2(o.kitchen)],
    ['житлова', m2(o.living)],
  ];
  return rows.filter((r): r is [string, string] => Boolean(r[1])).slice(0, 4);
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

  const facts = keyFacts(o);
  const similar = (await getOffers())
    .filter((x) => x.id !== o.id && x.deal === o.deal && x.kind === o.kind && x.region === o.region && x.images.length > 0)
    .map((x) => ({ x, d: Math.abs(Math.log((x.price || 1) / (o.price || 1))) + (x.locality === o.locality ? 0 : 0.3) + (o.rooms && x.rooms ? Math.abs(o.rooms - x.rooms) * 0.25 : 0) }))
    .sort((a, b) => a.d - b.d)
    .slice(0, 3)
    .map(({ x }) => x);
  const initials = (agentName || 'SPRAVA')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);

  return (
    <>
      <section className="dark obj-hero" aria-labelledby="obj-title">
        <Mark className="hero-bg-mark" />
        <div className="wrap stack obj-hero-in">
          <nav aria-label="Навігація" className="crumbs">
            <Link href={o.deal === 'rent' ? '/nerukhomist?deal=rent' : '/nerukhomist'}>
              <Icon name="back" size={16} /> Каталог
            </Link>
            <span aria-hidden="true">/</span>
            <span>{o.locality}</span>
          </nav>
          <div className="obj-top">
            <div className="stack" style={{ gap: 16, minWidth: 0 }}>
              <div className="obj-tags">
                <CopyId id={o.id} />
                <span className="obj-tag">{o.deal === 'rent' ? 'Оренда' : 'Продаж'}</span>
                {o.newBuild && <span className="obj-tag">Новобудова</span>}
                {dateUk(o.updated) && <span className="obj-upd">Оновлено {dateUk(o.updated)}</span>}
              </div>
              <h1 id="obj-title" className="obj-title">
                {title}
              </h1>
              <p className="obj-place">
                <Icon name="pin" size={18} /> {place(o)}
              </p>
            </div>
            <div className="obj-price">
              <b>{price(o)}</b>
              {pricePerM2(o) && <span>{pricePerM2(o)}</span>}
              <ShareButton title={`${title} — ${price(o)}`} className="btn btn-ghost btn-sm" />
            </div>
          </div>
        </div>
      </section>

      <section className="obj-body" aria-label="Фото і опис">
        <div className="wrap stack" style={{ gap: 48 }}>
          {ref && linkCode && <RememberAgent code={linkCode} />}
          <AgentShareBar objectId={o.id} title={`${title} — ${price(o)}`} />
          <PhotoMosaic images={o.images} alt={title} />

          <div className="obj-grid">
            <div className="stack" style={{ gap: 56, minWidth: 0 }}>
              {facts.length > 0 && (
                <ul className="obj-facts" aria-label="Головне">
                  {facts.map(([k, v]) => (
                    <li key={k}>
                      <b>{v}</b>
                      <span>{k}</span>
                    </li>
                  ))}
                </ul>
              )}

              <section aria-labelledby="specs-title" className="stack" style={{ gap: 20 }}>
                <p className="eyebrow">Деталі</p>
                <h2 id="specs-title" className="obj-h2">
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
                <section aria-labelledby="desc-title" className="stack" style={{ gap: 20 }}>
                  <p className="eyebrow">Від агента</p>
                  <h2 id="desc-title" className="obj-h2">
                    Опис
                  </h2>
                  <div className="desc">
                    <p className="desc-first">{o.title}</p>
                    {o.paragraphs.map((p, i) => (
                      <p key={i}>{p}</p>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="obj-side">
              <div className="agent-card">
                <div className="agent-row">
                  {agentPhoto ? (
                    <span className="avatar avatar-photo agent-ava" aria-hidden="true">
                      <Image src={agentPhoto} alt="" fill sizes="72px" />
                    </span>
                  ) : (
                    <span className="avatar agent-ava" aria-hidden="true">
                      {initials}
                    </span>
                  )}
                  <span className="stack" style={{ gap: 2, minWidth: 0 }}>
                    <span className="agent-role">{ref ? 'Ваш агент' : 'Агент об\u2019єкта'}</span>
                    <span className="agent-name">{agentName || 'Менеджер SPRAVA'}</span>
                    {agentPhone && <span className="agent-phone">{phonePretty(agentPhone)}</span>}
                  </span>
                </div>
                {agentObjects > 1 && (
                  <Link className="agent-more" href={`/nerukhomist?agent=${encodeURIComponent(o.agent.name)}${o.deal === 'rent' ? '&deal=rent' : ''}`}>
                    Усі об&apos;єкти агента · {agentObjects} <Icon name="arrow" size={16} />
                  </Link>
                )}
                {agentPhone && (
                  <div className="stack" style={{ gap: 10 }}>
                    <a className="btn btn-lime btn-block" href={telHref(agentPhone)} data-track="phone">
                      <Icon name="phone" size={18} /> Зателефонувати
                    </a>
                    <div style={{ display: 'flex', gap: 10 }}>
                      {s.viber && (
                        <a className="btn btn-ghost btn-sm" style={{ flex: 1 }} href={viberHref(s.viber)} data-track="viber">
                          <Icon name="viber" size={18} /> Viber
                        </a>
                      )}
                      {s.telegram && (
                        <a className="btn btn-ghost btn-sm" style={{ flex: 1 }} href={s.telegram} target="_blank" rel="noopener" data-track="telegram">
                          <Icon name="tg" size={18} /> Telegram
                        </a>
                      )}
                    </div>
                  </div>
                )}
              </div>
              <div className="obj-card" id="callback">
                <h2 style={{ fontSize: 22, letterSpacing: '-0.03em' }}>Записатися на перегляд</h2>
                <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                  Залиште номер — агент передзвонить і домовиться про зручний час.
                </p>
                <LeadForm kind="callback" objectId={o.id} submitLabel="Передзвоніть мені" extra={ref ? { agentRef: ref.name } : undefined} />
              </div>
              {office && (
                <p className="obj-office">
                  <Icon name="pin" size={16} /> Офіс: {office.city}, {office.address}
                </p>
              )}
            </aside>
          </div>
        </div>
      </section>

      {similar.length > 0 && (
        <section className="section pale" aria-labelledby="similar-title">
          <div className="wrap stack" style={{ gap: 32 }}>
            <div className="how-head">
              <div className="stack" style={{ gap: 14 }}>
                <p className="eyebrow">Ще варіанти</p>
                <h2 id="similar-title" className="h2">
                  Схожі об&apos;єкти
                </h2>
              </div>
              <Link href={`/nerukhomist${o.deal === 'rent' ? '?deal=rent&' : '?'}kind=${o.kind}`} className="btn btn-outline">
                Дивитися всі <Icon name="arrow" size={18} />
              </Link>
            </div>
            <div className="grid-cards grid-3">
              {similar.map((x) => (
                <OfferCard key={x.id} o={x} />
              ))}
            </div>
          </div>
        </section>
      )}

      <ObjectBar price={price(o)} tel={agentPhone ? telHref(agentPhone) : ''} formId="callback" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
