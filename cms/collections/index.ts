import type { CollectionConfig } from 'payload';
import { hashPassword, isHashed, newShareCode } from '../../lib/agent-password';
import { area, order, text } from '../fields';
import { revalidateHooks } from '../revalidate';

const loggedIn = ({ req }: { req: { user?: unknown } }) => Boolean(req.user);
const publicRead = { read: () => true, create: loggedIn, update: loggedIn, delete: loggedIn };

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Адміністратор', plural: 'Адміністратори' },
  admin: { useAsTitle: 'email', group: 'Налаштування' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 60 * 60 * 24 * 7 },
  fields: [{ name: 'name', label: "Ім'я", type: 'text' }],
};

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Файл', plural: 'Медіа' },
  admin: { group: 'Контент', description: 'Фото для сторінок, команди і банерів.' },
  access: publicRead,
  hooks: revalidateHooks,
  upload: {
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'card', width: 640 },
      { name: 'hero', width: 1600 },
    ],
  },
  fields: [text('alt', 'Опис зображення (alt)', { required: true, admin: { description: 'Що зображено — для доступності й SEO.' } })],
};

export const Offices: CollectionConfig = {
  slug: 'offices',
  labels: { singular: 'Офіс', plural: 'Офіси' },
  admin: { useAsTitle: 'city', group: 'Компанія', defaultColumns: ['city', 'address', 'order'] },
  defaultSort: 'order',
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    text('city', 'Місто', { required: true }),
    text('address', 'Адреса', { required: true }),
    text('note', 'Уточнення', { admin: { description: 'Напр. «IT Park M9», поверх, вхід' } }),
    {
      name: 'hours',
      label: 'Графік роботи',
      type: 'array',
      localized: true,
      labels: { singular: 'Рядок', plural: 'Рядки' },
      fields: [{ name: 'line', label: 'Рядок', type: 'text', required: true }],
    },
    { name: 'mapQuery', label: 'Адреса для карти', type: 'text', admin: { description: 'Як шукати на Google Maps, напр. «Вінниця, вул. 600-річчя, 1»' } },
    { name: 'instagram', label: 'Instagram офісу', type: 'text' },
    { name: 'phone', label: 'Телефон офісу', type: 'text', admin: { description: 'Порожньо — показується загальний номер' } },
    { name: 'photos', label: 'Фото офісу', type: 'upload', relationTo: 'media', hasMany: true, admin: { description: 'Для сторінки «Кар’єра», блок «Де ви працюватимете». Перше фото — головне' } },
    order,
  ],
};

export const Team: CollectionConfig = {
  slug: 'team',
  labels: { singular: 'Співробітник', plural: 'Команда' },
  admin: { useAsTitle: 'name', group: 'Компанія', defaultColumns: ['name', 'role', 'office', 'active', 'showOnAbout'] },
  defaultSort: 'order',
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    text('name', "Ім'я та прізвище", { required: true }),
    text('role', 'Посада', { required: true }),
    { name: 'office', label: 'Офіс', type: 'relationship', relationTo: 'offices' },
    {
      name: 'phone',
      label: 'Телефон (як у LigaPro)',
      type: 'text',
      admin: { description: 'За цим номером сайт знаходить агента в об\'єктах із LigaPro: показує фото і кнопку «Усі об\'єкти агента». Формат будь-який, напр. +380 63 851 48 85.' },
    },
    { name: 'photo', label: 'Фото', type: 'upload', relationTo: 'media', admin: { description: 'Вертикальне або квадратне, обличчя по центру. Показується в команді та на картках об\'єктів агента.' } },
    {
      name: 'active',
      label: 'Працює в агенції',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Зніміть, коли людина більше не працює: зникне з сайту і втратить вхід для агента.' },
    },
    {
      name: 'showOnAbout',
      label: 'Показувати в «Про нас»',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar', description: 'Зніміть, щоб сховати з розділу «Про нас». Вхід для агента і фото на його об\'єктах залишаються.' },
    },
    order,
    {
      type: 'collapsible',
      label: 'Вхід для агента',
      admin: { initCollapsed: true },
      fields: [
        {
          name: 'agentPassword',
          label: 'Пароль агента',
          type: 'text',
          access: { read: loggedIn },
          admin: {
            description:
              'Агент входить на сайті (spravagroup.com.ua/agent) за своїм телефоном і цим паролем, щоб надсилати об\'єкти клієнтам від себе. Введіть новий пароль (від 6 символів) і збережіть — він зашифрується. Порожньо = вхід вимкнено.',
          },
          hooks: {
            beforeChange: [
              ({ value }) => {
                if (typeof value !== 'string' || !value.trim()) return null;
                return isHashed(value) ? value : hashPassword(value.trim());
              },
            ],
          },
          validate: (v: unknown) => {
            const s = typeof v === 'string' ? v.trim() : '';
            return !s || s.startsWith('scrypt$') || s.length >= 6 || 'Пароль — щонайменше 6 символів';
          },
        },
        {
          name: 'shareCode',
          label: 'Код у посиланнях',
          type: 'text',
          access: { read: loggedIn },
          admin: { readOnly: true, description: 'Створюється сам. Його бачить клієнт у посиланні від агента.' },
          hooks: { beforeChange: [({ value }) => (typeof value === 'string' && value ? value : newShareCode())] },
        },
      ],
    },
  ],
};

export const Vacancies: CollectionConfig = {
  slug: 'vacancies',
  labels: { singular: 'Вакансія', plural: 'Вакансії' },
  admin: { useAsTitle: 'title', group: 'Компанія', defaultColumns: ['title', 'office', 'status'] },
  defaultSort: 'order',
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    text('title', 'Посада', { required: true }),
    { name: 'office', label: 'Місто (офіс)', type: 'relationship', relationTo: 'offices', required: true },
    text('format', 'Формат', { admin: { description: 'Напр. «повна зайнятість»' } }),
    area('description', 'Опис (необов’язково)'),
    {
      name: 'status',
      label: 'Статус',
      type: 'select',
      defaultValue: 'active',
      options: [
        { label: 'Відкрита', value: 'active' },
        { label: 'В архіві', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
    order,
  ],
};

export const Faq: CollectionConfig = {
  slug: 'faq',
  labels: { singular: 'Питання', plural: 'Поширені питання' },
  admin: { useAsTitle: 'question', group: 'Контент', defaultColumns: ['question', 'order'] },
  defaultSort: 'order',
  access: publicRead,
  hooks: revalidateHooks,
  fields: [text('question', 'Питання', { required: true }), area('answer', 'Відповідь', { required: true }), order],
};

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  labels: { singular: 'Відгук', plural: 'Відгуки' },
  admin: { useAsTitle: 'name', group: 'Контент', description: 'Блок відгуків на головній з’являється, коли є хоча б один опублікований відгук.' },
  defaultSort: 'order',
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    area('text', 'Текст відгуку', { required: true }),
    { name: 'name', label: "Ім'я клієнта", type: 'text', required: true },
    text('tag', 'Послуга / місто', { admin: { description: 'Напр. «Продаж квартири · Вінниця»' } }),
    { name: 'published', label: 'Опублікований', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    order,
  ],
};

export const LegalPages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Документ', plural: 'Юридичні сторінки' },
  admin: { useAsTitle: 'title', group: 'Контент', defaultColumns: ['title', 'slug', 'updatedAt'] },
  access: publicRead,
  hooks: revalidateHooks,
  fields: [
    text('title', 'Назва', { required: true }),
    {
      name: 'slug',
      label: 'Адреса сторінки',
      type: 'select',
      required: true,
      unique: true,
      options: [
        { label: '/polityka-konfidentsiinosti', value: 'polityka-konfidentsiinosti' },
        { label: '/umovy-vykorystannia', value: 'umovy-vykorystannia' },
      ],
      admin: { position: 'sidebar' },
    },
    text('updatedLabel', 'Редакція від', { admin: { position: 'sidebar', description: 'Напр. «1 грудня 2026»' } }),
    { name: 'content', label: 'Текст', type: 'richText', localized: true, required: true },
  ],
};

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Стаття', plural: 'Блог' },
  admin: {
    useAsTitle: 'title',
    group: 'Контент',
    defaultColumns: ['title', 'city', 'publishedAt', 'published'],
    description: 'Статті розділу /blog. Адреса статті — /blog/<адреса>. Неопубліковані статті на сайті не показуються.',
  },
  defaultSort: '-publishedAt',
  access: { ...publicRead, read: ({ req }) => (req.user ? true : { published: { equals: true } }) },
  hooks: revalidateHooks,
  fields: [
    text('title', 'Заголовок', { required: true }),
    {
      name: 'slug',
      label: 'Адреса (латиницею)',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'Напр. podatky-pry-prodazhu-kvartyry. Лише латиниця, цифри і дефіс.' },
      validate: (v: unknown) => (typeof v === 'string' && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) ? true : 'Лише малі латинські літери, цифри і дефіс'),
    },
    { name: 'published', label: 'Опубліковано', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'publishedAt', label: 'Дата публікації', type: 'date', required: true, defaultValue: () => new Date().toISOString(), admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMMM yyyy' } } },
    {
      name: 'city',
      label: 'Місто',
      type: 'select',
      defaultValue: 'all',
      options: [
        { label: 'Загальне', value: 'all' },
        { label: 'Київ', value: 'kyiv' },
        { label: 'Вінниця', value: 'vin' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'topic',
      label: 'Тема',
      type: 'select',
      defaultValue: 'buy',
      options: [
        { label: 'Купівля', value: 'buy' },
        { label: 'Продаж', value: 'sell' },
        { label: 'Ринок і ціни', value: 'market' },
        { label: 'Іпотека', value: 'mortgage' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'cover', label: 'Обкладинка', type: 'upload', relationTo: 'media', admin: { position: 'sidebar', description: 'Якщо не вибрати — підставиться фото за темою.' } },
    area('excerpt', 'Короткий опис', { required: true, maxLength: 260, admin: { description: 'Показується в списку статей і в Google, якщо не заповнено SEO-опис.' } }),
    { name: 'content', label: 'Текст статті', type: 'richText', localized: true, required: true },
  ],
};

export const collections = [Users, Media, Offices, Team, Vacancies, Faq, Reviews, LegalPages, Posts];
