import { NextResponse } from 'next/server';

// Each lead goes to every configured destination:
// - LigaPro CRM: posted to the agency's LigaPro site form (/ostavit_zayavku/), which LigaPro files under
//   «Сервіси → Заявки (ліди)». Production uses the agency's account by default; LIGAPRO_LEAD_URL overrides it
//   (set it to "off" to disable). Preview and local builds send nothing unless LIGAPRO_LEAD_URL is set.
// - Google Sheets web-app URL (LEADS_WEBHOOK_URL + LEADS_WEBHOOK_SECRET).
// - Telegram chat (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID).

const KINDS = new Set(['consult', 'callback', 'exclusive', 'contact', 'career']);
const LABEL: Record<string, string> = {
  consult: 'Консультація',
  callback: "Зворотний дзвінок по об'єкту",
  exclusive: 'Ексклюзивне представництво',
  contact: 'Форма контактів',
  career: 'Кар’єра',
};
const LIGAPRO_DEFAULT = 'https://128446.ligapro.ua/ostavit_zayavku/';

// LigaPro's site form reads the body as Windows-1251, so the form is percent-encoded in that charset.
const CP1251 = (() => {
  const map = new Map<string, number>();
  const decoded = new TextDecoder('windows-1251').decode(Uint8Array.from({ length: 128 }, (_, i) => i + 128));
  [...decoded].forEach((ch, i) => map.set(ch, i + 128));
  return map;
})();
const pct = (b: number) => '%' + b.toString(16).toUpperCase().padStart(2, '0');
function cp1251Form(fields: Record<string, string>) {
  const enc = (v: string) =>
    [...v]
      .map((ch) => {
        const c = ch.codePointAt(0)!;
        if (c < 128) return /[A-Za-z0-9*\-._]/.test(ch) ? ch : ch === ' ' ? '+' : pct(c);
        const b = CP1251.get(ch);
        return b === undefined ? '%3F' : pct(b);
      })
      .join('');
  return Object.entries(fields)
    .map(([k, v]) => `${k}=${enc(v)}`)
    .join('&');
}

function ligaproUrl() {
  const v = process.env.LIGAPRO_LEAD_URL?.trim();
  if (v === 'off') return '';
  return v || (process.env.VERCEL_ENV === 'production' ? LIGAPRO_DEFAULT : '');
}
const recent = new Map<string, number>();

const clip = (v: unknown, n = 500) => String(v ?? '').trim().slice(0, n);

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (clip(body.website)) return NextResponse.json({ ok: true }); // honeypot: pretend success

  const phone = clip(body.phone, 20).replace(/[^\d+]/g, '');
  const kind = clip(body.kind, 20);
  if (phone.replace(/\D/g, '').length < 10 || !KINDS.has(kind)) {
    return NextResponse.json({ ok: false, error: 'invalid' }, { status: 422 });
  }

  // Simple flood guard per phone number (per server instance).
  const now = Date.now();
  if ((recent.get(phone) ?? 0) > now - 30_000) return NextResponse.json({ ok: true });
  recent.set(phone, now);

  const lead = {
    date: new Date().toISOString(),
    kind,
    phone,
    name: clip(body.name, 120),
    message: clip(body.message, 2000),
    goal: clip(body.goal, 40),
    objectId: clip(body.objectId, 20),
    page: clip(body.page, 200),
    referer: clip(req.headers.get('referer'), 300),
  };

  const details = [
    lead.goal && `Задача: ${lead.goal}`,
    lead.objectId && `Об'єкт №${lead.objectId}`,
    lead.message && `Повідомлення: ${lead.message}`,
    `Сторінка: ${lead.page || lead.referer}`,
  ].filter(Boolean);

  const tasks: Promise<unknown>[] = [];
  const liga = ligaproUrl();
  if (liga) {
    const form = cp1251Form({
      fio: lead.name || 'Без імені',
      phone,
      email: '',
      zay_text: [`Заявка з сайту spravagroup.com.ua — ${LABEL[kind]}`, ...details].join(' | '),
    });
    tasks.push(
      fetch(liga, {
        method: 'POST',
        headers: {
          'content-type': 'application/x-www-form-urlencoded; charset=windows-1251',
          origin: new URL(liga).origin,
          referer: liga,
        },
        body: form,
        redirect: 'manual',
        signal: AbortSignal.timeout(10000),
      }).then((r) => {
        if (r.status >= 400) throw new Error(`LigaPro ${r.status}`);
      }),
    );
  }
  if (process.env.LEADS_WEBHOOK_URL) {
    tasks.push(
      fetch(process.env.LEADS_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...lead, secret: process.env.LEADS_WEBHOOK_SECRET ?? '' }),
        signal: AbortSignal.timeout(10000),
      }).then((r) => {
        if (!r.ok) throw new Error(`Sheets ${r.status}`);
      }),
    );
  }
  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const text = [`🟢 ${LABEL[kind]}`, `Телефон: ${phone}`, lead.name && `Ім'я: ${lead.name}`, ...details]
      .filter(Boolean)
      .join('\n');
    tasks.push(sendTelegram(process.env.TELEGRAM_BOT_TOKEN, process.env.TELEGRAM_CHAT_ID, text));
  }

  if (tasks.length === 0) {
    console.warn('Lead received but no destination is configured', lead);
    return NextResponse.json({ ok: true, stored: false });
  }
  const results = await Promise.allSettled(tasks);
  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length) console.error('Lead destination failed', failed.map((r) => String((r as PromiseRejectedResult).reason)));
  if (failed.length === results.length) {
    console.error('Lead delivery failed', failed, lead);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}

/** Sends to the chat; if the group was upgraded to a supergroup, Telegram returns the new ID — retry there and log it. */
async function sendTelegram(token: string, chatId: string, text: string): Promise<void> {
  const send = (id: string | number) =>
    fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ chat_id: id, text }),
      signal: AbortSignal.timeout(10000),
    });
  let r = await send(chatId);
  if (r.ok) return;
  const body = (await r.json().catch(() => ({}))) as { description?: string; parameters?: { migrate_to_chat_id?: number } };
  const moved = body.parameters?.migrate_to_chat_id;
  if (moved) {
    console.error(`Telegram group moved: set TELEGRAM_CHAT_ID=${moved} in Vercel`);
    r = await send(moved);
    if (r.ok) return;
  }
  throw new Error(`Telegram ${r.status}: ${body.description ?? ''}`);
}
