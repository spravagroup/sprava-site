import type { GlobalConfig } from 'payload';
import { area, image, items, text } from '../fields';
import { revalidateHooks } from '../revalidate';

const access = { read: () => true };
const hooks = { afterChange: revalidateHooks.afterChange };

const hero = (descr = 'Перший екран сторінки') => ({
  type: 'collapsible' as const,
  label: 'Перший екран',
  admin: { description: descr },
  fields: [
    text('eyebrow', 'Надзаголовок'),
    text('title', 'Заголовок', { required: true }),
    text('accent', 'Виділена частина заголовка', { admin: { description: 'Друга частина заголовка, підсвічена кольором' } }),
    area('lead', 'Підзаголовок'),
    image('heroImage', 'Фото', 'Порожньо — стоїть фото з брендбука'),
  ],
});

const closing = {
  type: 'collapsible' as const,
  label: 'Фінальний блок',
  fields: [text('closingTitle', 'Заголовок'), text('closingAccent', 'Виділена частина')],
};

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Контакти й месенджери',
  admin: { group: 'Налаштування' },
  access,
  hooks,
  fields: [
    { name: 'phone', label: 'Телефон агенції', type: 'text', required: true, admin: { description: 'У будь-якому форматі, напр. +380 63 173 30 30' } },
    { name: 'phoneCareer', label: 'Телефон для кандидатів', type: 'text', admin: { description: 'Порожньо — загальний' } },
    { name: 'email', label: 'E-mail агенції', type: 'email' },
    { name: 'viber', label: 'Номер Viber', type: 'text', admin: { description: 'Порожньо — кнопки Viber немає' } },
    { name: 'telegram', label: 'Посилання на Telegram', type: 'text', admin: { description: 'Напр. https://t.me/sprava. Порожньо — кнопки немає' } },
    { name: 'googleReviews', label: 'Посилання на відгуки в Google', type: 'text' },
    {
      name: 'socials',
      label: 'Соцмережі',
      type: 'array',
      labels: { singular: 'Соцмережа', plural: 'Соцмережі' },
      fields: [
        { name: 'network', label: 'Мережа', type: 'select', defaultValue: 'instagram', options: ['instagram', 'facebook', 'tiktok', 'youtube', 'telegram'].map((v) => ({ label: v, value: v })) },
        { name: 'label', label: 'Підпис', type: 'text', localized: true, admin: { description: 'Напр. «Київ»' } },
        { name: 'url', label: 'Посилання', type: 'text', required: true },
      ],
    },
    text('tagline', 'Слоган у футері'),
  ],
};

export const Home: GlobalConfig = {
  slug: 'home',
  label: 'Головна',
  admin: { group: 'Сторінки' },
  access,
  hooks,
  fields: [
    hero(),
    {
      name: 'chips',
      label: 'Мітки під заголовком',
      type: 'array',
      localized: true,
      labels: { singular: 'Мітка', plural: 'Мітки' },
      fields: [{ name: 'label', label: 'Текст', type: 'text', required: true }],
    },
    {
      type: 'collapsible',
      label: '«Як ми працюємо»',
      fields: [
        text('howEyebrow', 'Надзаголовок'),
        text('sellTitle', 'Заголовок для продавця'),
        items('sellSteps', 'Кроки для продавця', { max: 6 }),
        text('buyTitle', 'Заголовок для покупця'),
        items('buySteps', 'Кроки для покупця', { max: 6 }),
      ],
    },
    { type: 'collapsible', label: 'Поширені питання', admin: { description: 'Самі питання — у розділі «Поширені питання»' }, fields: [text('faqEyebrow', 'Надзаголовок'), text('faqTitle', 'Заголовок')] },
    { type: 'collapsible', label: 'Відгуки', admin: { description: 'Самі відгуки — у розділі «Відгуки»' }, fields: [text('reviewsTitle', 'Заголовок')] },
    closing,
  ],
};

export const Exclusive: GlobalConfig = {
  slug: 'exclusive',
  label: 'Наш підхід',
  admin: { group: 'Сторінки' },
  access,
  hooks,
  fields: [
    hero(),
    text('ctaLabel', 'Текст кнопки на першому екрані'),
    {
      type: 'collapsible',
      label: 'Порівняння',
      fields: [
        text('compareTitle', 'Заголовок'),
        area('compareLead', 'Підзаголовок'),
        text('colThem', 'Назва колонки «посередник»'),
        text('colUs', 'Назва колонки «SPRAVA»'),
        {
          name: 'compare',
          label: 'Рядки',
          type: 'array',
          localized: true,
          labels: { singular: 'Рядок', plural: 'Рядки' },
          fields: [
            { name: 'criterion', label: 'Критерій', type: 'text', required: true },
            { name: 'them', label: 'Посередник', type: 'text', required: true },
            { name: 'us', label: 'SPRAVA', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      type: 'collapsible',
      label: 'Форма з вибором задачі',
      fields: [
        {
          name: 'goals',
          label: 'Варіанти',
          type: 'array',
          localized: true,
          labels: { singular: 'Варіант', plural: 'Варіанти' },
          fields: [
            { name: 'key', label: 'Код', type: 'select', required: true, options: ['sell', 'buy', 'lease', 'rent'].map((v) => ({ label: v, value: v })) },
            { name: 'label', label: 'Кнопка вибору', type: 'text', required: true },
            { name: 'title', label: 'Заголовок форми', type: 'text', required: true },
            { name: 'button', label: 'Кнопка відправки', type: 'text', required: true },
          ],
        },
      ],
    },
    { type: 'collapsible', label: 'Блок для продавця', fields: [text('sellerTitle', 'Заголовок'), items('seller', 'Пункти', { max: 6 })] },
  ],
};

export const About: GlobalConfig = {
  slug: 'about',
  label: 'Про нас',
  admin: { group: 'Сторінки' },
  access,
  hooks,
  fields: [
    hero(),
    { type: 'collapsible', label: 'Місія', fields: [text('missionTitle', 'Заголовок'), area('mission', 'Головна думка'), area('missionMore', 'Продовження')] },
    { type: 'collapsible', label: 'Цінності', fields: [text('valuesTitle', 'Заголовок'), items('values', 'Цінності', { max: 6 })] },
    {
      type: 'collapsible',
      label: 'Наш підхід',
      fields: [
        text('approachTitle', 'Заголовок'),
        {
          name: 'approach',
          label: 'Абзаци',
          type: 'array',
          localized: true,
          labels: { singular: 'Абзац', plural: 'Абзаци' },
          fields: [{ name: 'text', label: 'Текст', type: 'textarea', required: true }],
        },
        text('approachTagline', 'Підсумкова фраза'),
      ],
    },
    { type: 'collapsible', label: 'Команда й офіси', admin: { description: 'Люди — у розділі «Команда», адреси — «Офіси»' }, fields: [text('teamTitle', 'Заголовок команди'), text('citiesTitle', 'Заголовок офісів')] },
    closing,
  ],
};

export const Career: GlobalConfig = {
  slug: 'career',
  label: "Кар'єра",
  admin: { group: 'Сторінки' },
  access,
  hooks,
  fields: [
    hero(),
    { type: 'collapsible', label: 'Переваги', fields: [text('benefitsTitle', 'Заголовок'), items('benefits', 'Переваги', { max: 8 })] },
    { type: 'collapsible', label: 'Навчання', fields: [text('trainingTitle', 'Заголовок'), items('training', 'Етапи', { max: 6 })] },
    {
      type: 'collapsible',
      label: 'Де ви працюватимете',
      admin: { description: 'Найкращі фото офісів, без поділу на міста. Блок з’являється, коли додано хоч одне фото' },
      fields: [
        text('officesTitle', 'Заголовок'),
        area('officesLead', 'Текст'),
        { name: 'officePhotos', label: 'Фото офісів', type: 'upload', relationTo: 'media', hasMany: true, admin: { description: 'До 5 фото, краще рівно 5. Перше — велике' } },
      ],
    },
    {
      type: 'collapsible',
      label: 'Життя команди',
      admin: { description: 'Фото й відео з івентів. Блок з’являється, коли додано хоч одне фото чи відео' },
      fields: [
        text('lifeTitle', 'Заголовок'),
        area('lifeLead', 'Текст'),
        { name: 'lifePhotos', label: 'Фото', type: 'upload', relationTo: 'media', hasMany: true, admin: { description: 'До 12 фото. Порядок — як тут' } },
        {
          name: 'lifeVideos',
          label: 'Відео',
          type: 'array',
          maxRows: 4,
          labels: { singular: 'Відео', plural: 'Відео' },
          admin: { description: 'Посилання на YouTube (звичайне відео або Shorts)' },
          fields: [{ name: 'url', label: 'Посилання на YouTube', type: 'text', required: true }],
        },
      ],
    },
    { type: 'collapsible', label: 'Вакансії й анкета', admin: { description: 'Самі вакансії — у розділі «Вакансії»' }, fields: [text('vacanciesTitle', 'Заголовок вакансій'), text('applyTitle', 'Заголовок анкети'), area('applyLead', 'Текст біля анкети')] },
  ],
};

export const Contacts: GlobalConfig = {
  slug: 'contacts',
  label: 'Контакти',
  admin: { group: 'Сторінки' },
  access,
  hooks,
  fields: [text('title', 'Заголовок', { required: true }), text('formTitle', 'Заголовок форми'), area('formLead', 'Текст біля форми')],
};

export const Catalog: GlobalConfig = {
  slug: 'catalog',
  label: 'Пошук нерухомості',
  admin: { group: 'Сторінки', description: "Об'єкти редагуються лише в LigaPro. Тут — тексти сторінки каталогу." },
  access,
  hooks,
  fields: [text('title', 'Заголовок', { required: true }), text('emptyTitle', 'Заголовок, коли нічого не знайдено'), area('emptyText', 'Текст, коли нічого не знайдено')],
};

export const globals = [Settings, Home, Catalog, Exclusive, About, Career, Contacts];
export const seoGlobals = ['home', 'catalog', 'exclusive', 'about', 'career', 'contacts'];
