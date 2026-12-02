import type { Metadata } from 'next';
import { Faq, faqJsonLd, type FaqItem } from '@/components/Faq';
import { Icon, Mark } from '@/components/Icon';
import { ReferralForm } from '@/components/ReferralForm';
import { getOffices, getSettings } from '@/lib/cms';
import { phonePretty, telHref } from '@/lib/site';

// Hidden from search until the agency approves the programme: no sitemap entry, no menu link yet.
export const metadata: Metadata = {
  title: 'Спільна SPRAVA — партнерська програма',
  description: 'Порекомендуйте власника, який продає нерухомість у Вінниці чи Києві, і отримайте 10% від винагороди агенції SPRAVA після угоди.',
  alternates: { canonical: '/spilna-sprava' },
  robots: { index: false, follow: false },
};

const STEPS = [
  { t: 'Ви рекомендуєте', d: 'Знайомий продає квартиру чи будинок? Спитайте, чи можна передати його контакт, і заповніть форму на цій сторінці.' },
  { t: 'Ми беремо в роботу', d: 'Менеджер телефонує власнику протягом робочого дня. Далі працює агент: оцінка, підготовка об’єкта, реклама, покупці.' },
  { t: 'Ви знаєте, як іде справа', d: 'Рекомендація отримує номер, і ми повідомляємо вам про кожен етап — від першої розмови до угоди.' },
  { t: 'Отримуєте 10%', d: 'Після угоди ви отримуєте 10% від винагороди, яку агенція отримала від власника.' },
];

const RULES = [
  { t: '10% від нашої винагороди', d: 'Рахуємо від суми, яку агенція фактично отримала за угоду. Сума фіксується до виплати.' },
  { t: 'Без внесків і рівнів', d: 'Не потрібно нічого купувати чи залучати друзів. Одна рекомендація — одна винагорода.' },
  { t: 'Лише зі згоди власника', d: 'Ви передаєте контакт тільки тоді, коли людина погодилась на дзвінок. Ми не тиснемо і не телефонуємо «холодно».' },
  { t: 'Перша рекомендація — ваша', d: 'Якщо власник уже працює з SPRAVA або його порекомендували раніше, винагорода за ним не нараховується.' },
];

const WHO = [
  'Колишні клієнти SPRAVA',
  'Знайомі й родина',
  'Керуючі ОСББ і ЖК',
  'Майстри, дизайнери, клінінг',
  'Нотаріуси, юристи, бухгалтери',
  'Усі, хто чує «продаю квартиру»',
];

const FAQ: FaqItem[] = [
  { q: 'Скільки я отримаю в гривнях?', a: 'Приклад: якщо винагорода агенції за угоду — 100 000 грн, ваші 10% — це 10 000 грн. Точна сума залежить від угоди й фіксується до виплати.' },
  { q: 'Коли мені заплатять?', a: 'Після того як угоду завершено і агенція отримала свою винагороду. Ми повідомимо суму й дату виплати заздалегідь.' },
  { q: 'Незручно «продавати» знайомого. Як бути?', a: 'Ви нічого не продаєте — ви радите перевірену агенцію. Контакт передається лише з дозволу власника, а умови співпраці він обговорює з нами напряму.' },
  { q: 'Це якась мережевка?', a: 'Ні. Жодних внесків, рівнів і залучення інших учасників. Ви рекомендуєте власника — і отримуєте винагороду, якщо угода відбулась.' },
  { q: 'А якщо власник передумає?', a: 'Ви нічого не втрачаєте. Ми повідомимо, на якому етапі зупинилась справа і чому.' },
  { q: 'Які об’єкти підходять?', a: 'Квартири, будинки, ділянки й комерційна нерухомість у Вінниці, Києві та околицях, які власник хоче продати.' },
];

export default async function SpilnaSprava() {
  const [offices, s] = await Promise.all([getOffices(), getSettings()]);
  const cities = offices.length ? offices.map((o) => o.city) : ['Вінниця', 'Київ'];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQ)) }} />

      <section className="dark hero" aria-labelledby="ref-title">
        <div className="wrap hero-in">
          <div className="hero-text">
            <p className="eyebrow">Спільна SPRAVA · партнерська програма</p>
            <h1 id="ref-title" className="h1" style={{ fontSize: 'clamp(40px, 4.6vw, 68px)' }}>
              Знаєте, хто продає квартиру? <span style={{ color: 'var(--lime)' }}>Отримайте 10%</span> нашої винагороди.
            </h1>
            <p className="lead">Ви знаєте людей. Ми знаємо ринок. Порекомендуйте власника — ми зробимо решту, а після угоди ви отримаєте винагороду.</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
              <a href="#recommend" className="btn btn-lime btn-lg">
                Порекомендувати власника
              </a>
              <a href="#how" style={{ color: '#fff', fontWeight: 500, display: 'inline-flex', gap: 8, alignItems: 'center', minHeight: 44 }}>
                Як це працює <Icon name="arrow" size={18} />
              </a>
            </div>
          </div>
          <div className="ref-calc" aria-label="Приклад розрахунку винагороди">
            <Mark className="ref-calc-mark" />
            <p className="eyebrow">Приклад</p>
            <div className="ref-calc-row">
              <span>Винагорода агенції за угоду</span>
              <strong>100 000 грн</strong>
            </div>
            <div className="ref-calc-row">
              <span>Ваша частка</span>
              <strong>10%</strong>
            </div>
            <div className="ref-calc-total">
              <span>Ви отримуєте</span>
              <strong>10 000 грн</strong>
            </div>
            <p className="ref-calc-note">Без внесків. Виплата після угоди.</p>
          </div>
        </div>
      </section>

      <section id="how" className="section" aria-labelledby="how-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Як це працює</p>
            <h2 id="how-title" className="h2">
              Від вас — контакт. Від нас — усе інше.
            </h2>
          </div>
          <ol className="steps">
            {STEPS.map((st, i) => (
              <li key={st.t}>
                <span className="steps-n">{String(i + 1).padStart(2, '0')}</span>
                <span className="steps-t">{st.t}</span>
                <span className="steps-d">{st.d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="rules" className="section pale" aria-labelledby="rules-title">
        <div className="wrap stack" style={{ gap: 40 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Правила</p>
            <h2 id="rules-title" className="h2">
              Чесно і прозоро
            </h2>
          </div>
          <ul className="benefits">
            {RULES.map((r) => (
              <li key={r.t}>
                <Mark style={{ width: 28, height: 28 }} color="var(--forest)" />
                <span className="steps-t">{r.t}</span>
                <span className="steps-d">{r.d}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="who-title">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Кому підходить</p>
            <h2 id="who-title" className="h2">
              Тим, хто першим чує про продаж
            </h2>
          </div>
          <ul className="ref-who">
            {WHO.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="recommend" className="section pale" aria-labelledby="rec-title">
        <div className="wrap two-col">
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Рекомендація</p>
            <h2 id="rec-title" className="h2">
              Передайте контакт власника
            </h2>
            <p className="lead">
              Заповніть форму — менеджер зв&apos;яжеться з власником протягом робочого дня і повідомить вам, як іде справа.
              {s.phone && (
                <>
                  {' '}
                  Питання щодо програми: <a href={telHref(s.phone)}>{phonePretty(s.phone)}</a>.
                </>
              )}
            </p>
          </div>
          <div className="form-card">
            <ReferralForm cities={cities} goals={['Продаж квартири', 'Продаж будинку', 'Продаж ділянки', 'Комерційна нерухомість']} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className="wrap stack" style={{ gap: 32 }}>
          <div className="stack" style={{ gap: 16 }}>
            <p className="eyebrow">Питання</p>
            <h2 id="faq-title" className="h2">
              Що зазвичай питають
            </h2>
          </div>
          <Faq items={FAQ} />
        </div>
      </section>
    </>
  );
}
