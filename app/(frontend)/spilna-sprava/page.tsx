import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Faq, faqJsonLd, type FaqItem } from '@/components/Faq';
import { Icon, Mark } from '@/components/Icon';
import { ReferralForm } from '@/components/ReferralForm';
import { getOffices } from '@/lib/cms';

// Hidden from search until the agency approves the programme: no sitemap entry, no menu link yet.
export const metadata: Metadata = {
  title: 'Спільна SPRAVA — порадьте нас і отримайте 10%',
  description: 'Знаєте, хто продає нерухомість у Вінниці чи Києві? Передайте контакт SPRAVA і отримайте 10% нашої винагороди після угоди.',
  alternates: { canonical: '/spilna-sprava' },
  robots: { index: false, follow: false },
};

const STEPS = [
  { t: 'Дайте контакт', d: 'Власник погодився — заповніть форму за хвилину.' },
  { t: 'Ми продаємо', d: 'Оцінка, реклама, покупці, угода — на нас.' },
  { t: 'Ви отримуєте 10%', d: 'Від нашої винагороди, одразу після угоди.' },
];

const STAGES: { t: string; d?: string; state: 'done' | 'now' | 'next' }[] = [
  { t: 'Рекомендацію отримано', d: '2 грудня', state: 'done' },
  { t: 'Розмова з власником', d: '3 грудня', state: 'done' },
  { t: 'Договір з власником', d: '6 грудня', state: 'done' },
  { t: 'Об’єкт у продажу', d: '12 переглядів', state: 'now' },
  { t: 'Угода', state: 'next' },
  { t: 'Виплата вам', state: 'next' },
];

const PROMISES = ['Без внесків', 'Тільки зі згоди власника', 'Виплата після угоди'];

const FAQ: FaqItem[] = [
  { q: 'Скільки це в гривнях?', a: 'Винагорода агенції 100 000 грн → ваші 10 000 грн. Точну суму назвемо до виплати.' },
  { q: 'Коли виплата?', a: 'Після угоди, коли агенція отримала свою винагороду.' },
  { q: 'Що, як власника вже хтось порадив?', a: 'Зараховуємо першу рекомендацію. Якщо власник уже працює з нами, винагорода не нараховується.' },
  { q: 'А якщо власник передумає?', a: 'Ви нічого не втрачаєте. Скажемо, на якому етапі зупинилось і чому.' },
];

// Hidden for now at the agency's request (no prices/amounts on the site). Set to false to bring the page back.
const HIDDEN = true;

export default async function SpilnaSprava() {
  if (HIDDEN) notFound();
  const offices = await getOffices();
  const cities = offices.length ? offices.map((o) => o.city) : ['Вінниця', 'Київ'];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ)) }} />

      <section className="dark hero" aria-labelledby="ref-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Спільна SPRAVA</p>
            <h1 id="ref-title" className="h1">
              Порадьте нас — <span style={{ color: 'var(--lime)' }}>отримайте 10%</span>
            </h1>
            <p className="lead">Знаєте, хто продає нерухомість? Дайте контакт. Решту зробимо ми.</p>
            <a href="#recommend" className="btn btn-lime btn-lg" style={{ alignSelf: 'flex-start' }}>
              Порекомендувати власника <Icon name="arrow" size={18} />
            </a>
            <ul className="ref-trust">
              {PROMISES.map((p) => (
                <li key={p}>
                  <Icon name="check" size={16} /> {p}
                </li>
              ))}
            </ul>
          </div>
          <div className="ref-big" aria-label="Приклад: 10 000 гривень за одну рекомендацію">
            <Mark className="ref-big-mark" />
            <strong>10 000 ₴</strong>
            <span>за одну рекомендацію</span>
            <small>при винагороді агенції 100 000 ₴</small>
          </div>
        </div>
      </section>

      <section className="section" aria-label="Як це працює">
        <div className="wrap">
          <ol className="ref-steps">
            {STEPS.map((st, i) => (
              <li key={st.t}>
                <span className="ref-steps-n">{i + 1}</span>
                <span className="ref-steps-t">{st.t}</span>
                <span className="ref-steps-d">{st.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section pale" aria-labelledby="cab-title">
        <div className="wrap ref-cab">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">
              Особистий кабінет <span className="ref-soon">скоро</span>
            </p>
            <h2 id="cab-title" className="h2">
              Кожен етап — у вас на екрані
            </h2>
            <p className="lead">Бачите, де ваша справа зараз і скільки отримаєте. Без дзвінків «ну що там?».</p>
          </div>
          <div className="ref-mock" aria-label="Приклад кабінету партнера">
            <div className="ref-mock-head">
              <span>
                <strong>Справа #1042</strong>
                <small>Квартира · Вінниця</small>
              </span>
              <span className="ref-mock-badge">У продажу</span>
            </div>
            <ol className="ref-stages">
              {STAGES.map((st) => (
                <li key={st.t} className={st.state}>
                  <span className="dot">{st.state === 'done' && <Icon name="check" size={14} />}</span>
                  <span className="t">{st.t}</span>
                  {st.d && <span className="d">{st.d}</span>}
                </li>
              ))}
            </ol>
            <div className="ref-mock-foot">
              <span>Ваша винагорода</span>
              <strong>≈ 10 000 ₴</strong>
            </div>
          </div>
        </div>
      </section>

      <section id="recommend" className="section pale" aria-labelledby="rec-title">
        <div className="wrap ref-form-wrap">
          <div className="stack" style={{ gap: 12, textAlign: 'center', alignItems: 'center' }}>
            <h2 id="rec-title" className="h2">
              Передайте контакт
            </h2>
            <p className="lead">Зателефонуємо власнику протягом робочого дня.</p>
          </div>
          <div className="form-card">
            <ReferralForm cities={cities} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap stack" style={{ gap: 32, maxWidth: 860 }}>
          <h2 id="faq-title" className="h2">
            Коротко про головне
          </h2>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}
