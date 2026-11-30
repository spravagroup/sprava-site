/**
 * SPRAVA — приймання заявок із сайту в Google-таблицю.
 *
 * Як підключити (робиться в Google-акаунті агенції):
 * 1. Створіть Google-таблицю «SPRAVA — заявки з сайту».
 * 2. Розширення → Apps Script, вставте цей код замість наявного, збережіть.
 * 3. У рядку SECRET нижче впишіть будь-який довгий випадковий рядок.
 * 4. Розгорнути → Нове розгортання → тип «Вебзастосунок»:
 *    «Виконувати як: Я», «Хто має доступ: Будь-хто». Скопіюйте URL вебзастосунку.
 * 5. У Vercel → Settings → Environment Variables додайте
 *    LEADS_WEBHOOK_URL = скопійований URL і LEADS_WEBHOOK_SECRET = той самий рядок, що в SECRET.
 */
const SECRET = 'ЗАМІНІТЬ_НА_ВИПАДКОВИЙ_РЯДОК';
const RESUME_FOLDER = 'SPRAVA — резюме кандидатів';

const LEAD_HEADERS = ['Дата', 'Тип', 'Телефон', "Ім'я", 'Задача', "№ об'єкта", 'Повідомлення', 'Сторінка'];
const CANDIDATE_HEADERS = ['Дата', "Ім'я", 'Телефон', 'Місто', 'Посада', 'Досвід', 'Резюме', 'Джерело'];
const KIND = { consult: 'Консультація', callback: "Дзвінок по об'єкту", exclusive: 'Ексклюзив', contact: 'Контакти' };

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return json({ ok: false });
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const date = Utilities.formatDate(new Date(d.date || Date.now()), 'Europe/Kyiv', 'dd.MM.yyyy HH:mm');
  if (d.kind === 'career') {
    let link = '';
    if (d.resume && d.resume.data) {
      const blob = Utilities.newBlob(Utilities.base64Decode(d.resume.data), d.resume.type, d.resume.name);
      link = folder().createFile(blob).getUrl();
    }
    sheet(ss, 'Кандидати', CANDIDATE_HEADERS).appendRow([date, d.name, "'" + d.phone, d.city, d.role, d.experience, link, d.source]);
  } else {
    sheet(ss, 'Заявки', LEAD_HEADERS).appendRow([date, KIND[d.kind] || d.kind, "'" + d.phone, d.name, d.goal, d.objectId, d.message, d.page]);
  }
  return json({ ok: true });
}

function sheet(ss, name, headers) {
  let sh = ss.getSheetByName(name);
  if (!sh) {
    sh = ss.insertSheet(name);
    sh.appendRow(headers);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sh;
}

function folder() {
  const it = DriveApp.getFoldersByName(RESUME_FOLDER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(RESUME_FOLDER);
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
