# SPRAVA Property Group — сайт

Next.js (App Router), деплой на Vercel. Об'єкти — з XML-фіду LigaPro, без ручного введення.

## Як це працює
- `lib/feed.ts` — завантажує фід, нормалізує об'єкти (номер = `internal-id` із CRM), тримає копію 15 хв. Зняті з публікації об'єкти зникають із фіду, а отже й із сайту.
- `/nerukhomist` — каталог з фільтрами; точний номер об'єкта у пошуку одразу відкриває картку.
- `/nerukhomist/[id]` — картка об'єкта.
- `app/api/lead` — усі форми. Заявки йдуть у Google Sheets (через `LEADS_WEBHOOK_URL`) і, за бажанням, у Telegram.
- Тексти: `data/content.ts`, `data/faq.json`. Контакти: `lib/site.ts` та змінні середовища.
- Кольори бренду — CSS-змінні на початку `app/globals.css`.

## Локально
```bash
npm install
cp .env.example .env.local
npm run dev
```
