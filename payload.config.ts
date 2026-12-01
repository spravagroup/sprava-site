import { postgresAdapter } from '@payloadcms/db-postgres';
import { redirectsPlugin } from '@payloadcms/plugin-redirects';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob';
import { en } from '@payloadcms/translations/languages/en';
import { uk } from '@payloadcms/translations/languages/uk';
import path from 'path';
import { buildConfig } from 'payload';
import sharp from 'sharp';
import { fileURLToPath } from 'url';
import { collections } from './cms/collections';
import { globals, seoGlobals } from './cms/globals';
import { revalidateHooks } from './cms/revalidate';

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: 'users',
    meta: {
      titleSuffix: ' · SPRAVA адмінка',
      icons: [{ rel: 'icon', type: 'image/x-icon', url: '/favicon.ico' }],
    },
    importMap: { baseDir: dirname },
  },
  i18n: { supportedLanguages: { uk, en }, fallbackLanguage: 'uk' },
  // Content for the Ukrainian and English versions is edited separately (ТЗ, розділ 11).
  localization: {
    locales: [
      { code: 'uk', label: 'Українська' },
      { code: 'en', label: 'English' },
    ],
    defaultLocale: 'uk',
    fallback: true,
  },
  collections,
  globals,
  editor: lexicalEditor(),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    push: false,
    migrationDir: path.resolve(dirname, 'migrations'),
  }),
  sharp,
  typescript: { outputFile: path.resolve(dirname, 'cms/payload-types.ts') },
  plugins: [
    seoPlugin({
      collections: ['pages', 'posts'],
      globals: seoGlobals,
      uploadsCollection: 'media',
      tabbedUI: true,
      generateTitle: ({ doc }) => (doc as { title?: string })?.title ?? 'SPRAVA Property Group',
    }),
    redirectsPlugin({
      collections: ['pages'],
      redirectTypes: ['301', '302'],
      overrides: {
        labels: { singular: 'Редирект', plural: 'Редиректи' },
        admin: { group: 'Налаштування', description: 'Якщо змінили адресу сторінки — додайте тут старий шлях і новий, щоб не втратити трафік і позиції в Google.' },
        hooks: revalidateHooks,
      },
    }),
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      collections: { media: true },
      token: process.env.BLOB_READ_WRITE_TOKEN,
    }),
  ],
});
