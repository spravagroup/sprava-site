# SPRAVA Property Group — сайт

Next.js (App Router) + адмінка Payload CMS, деплой на Vercel. Об'єкти — з XML-фіду LigaPro, без ручного введення.

## Як це працює
- **Адмінка**: `/admin`. Тексти сторінок, контакти, офіси, команда, вакансії, FAQ, відгуки, юридичні сторінки, SEO-поля, редиректи, фото. Окремі версії UA/EN. Після збереження сайт оновлюється сам.
- **База**: Neon Postgres (Vercel Storage → `DATABASE_URL`), **фото**: Vercel Blob (`BLOB_READ_WRITE_TOKEN`).
- **Міграції**: `migrations/`. На кожному деплої `npm run build` спочатку виконує `payload migrate`. Друга міграція заповнює адмінку стартовими текстами.
- `lib/feed.ts` — фід LigaPro (номер об'єкта = `internal-id` у CRM), копія тримається 15 хв.
- `app/(frontend)` — сайт, `app/(payload)` — адмінка й API Payload.
- `app/(frontend)/api/lead` — заявки → LigaPro («Сервіси → Заявки (ліди)», на проді за замовчуванням, `LIGAPRO_LEAD_URL` перевизначає), Google Sheets (`LEADS_WEBHOOK_URL`, скрипт у `scripts/google-sheets.gs`) і за бажанням Telegram. `api/career` — анкети кандидатів → Google Sheets.
- Кольори бренду — CSS-змінні на початку `app/(frontend)/globals.css`.

## Локально
```bash
npm install
cp .env.example .env.local   # DATABASE_URL на локальний Postgres, PAYLOAD_SECRET — будь-який довгий рядок
npx payload migrate
npm run dev
```
Змінили поля в `cms/`? `npm run migration -- <назва>` і закомітьте файл міграції. (Скрипт вмикає поля сховища Vercel Blob, інакше міграція загубить колонку `_objectkey` у `media`.)
