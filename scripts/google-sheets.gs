/**
 * SPRAVA — приймання заявок і анкет із сайту в Google-таблицю «SPRAVA — заявки з сайту»
 * (акаунт агенції spravaproperty@gmail.com). Працює як окремий проєкт Apps Script
 * «SPRAVA — заявки з сайту (не видаляти)», розгорнутий як вебзастосунок
 * (виконується від імені агенції, доступ «Усі»). Його адреса — у Vercel: LEADS_WEBHOOK_URL.
 *
 * Як розгорнути заново: новий проєкт Apps Script → вставити цей код → вписати SHEET_ID таблиці →
 * запустити setup() (дати дозволи) → Ввести в дію → Веб-додаток → нову адресу /exec у LEADS_WEBHOOK_URL.
 * SECRET порожній: захистом є сама адреса вебзастосунку. Якщо захочете ключ — впишіть однаковий рядок
 * тут і в LEADS_WEBHOOK_SECRET у Vercel.
 */
const SECRET = '';
const SHEET_ID = '1np_V9Tw7rmHZTsLnA1qiUKJpik762Kr6j3df7ggHYN0';
const RESUME_FOLDER = 'SPRAVA — резюме кандидатів';

const LEAD_HEADERS = ['Дата', 'Тип', 'Телефон', "Ім'я", 'Задача', "№ об'єкта", 'Повідомлення', 'Сторінка'];
const CANDIDATE_HEADERS = ['Дата', "Ім'я", 'Телефон', 'Місто', 'Посада', 'Досвід', 'Резюме', 'Джерело'];
const KIND = { consult: 'Консультація', callback: "Дзвінок по об'єкту", exclusive: 'Ексклюзив', contact: 'Контакти' };

// Запустіть один раз: створює аркуші та папку для резюме і запитує дозволи.
function setup() {
  const ss = SpreadsheetApp.openById(SHEET_ID);
  sheet(ss, 'Заявки', LEAD_HEADERS);
  sheet(ss, 'Кандидати', CANDIDATE_HEADERS);
  folder();
  ss.getSheets().forEach(function (s) { if (s.getLastRow() === 0 && ss.getSheets().length > 2) ss.deleteSheet(s); });
}

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (d.secret !== SECRET) return json({ ok: false });
  const ss = SpreadsheetApp.openById(SHEET_ID);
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
