import { NextResponse } from 'next/server';
import { sendTelegram } from '@/lib/telegram';

// Candidate forms go to the same Google Apps Script web app as leads (LEADS_WEBHOOK_URL),
// with kind "career"; the script saves the resume to Drive and appends a row to the Candidates sheet.
// They also go to the Telegram leads chat, with the resume attached as a file.

const MAX = 4 * 1024 * 1024;
const TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);
const clip = (v: FormDataEntryValue | null, n = 200) => String(v ?? '').trim().slice(0, n);

export async function POST(req: Request) {
  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  if (clip(fd.get('website'))) return NextResponse.json({ ok: true });

  const phone = clip(fd.get('phone'), 20).replace(/[^\d+]/g, '');
  const name = clip(fd.get('name'), 120);
  if (!name || phone.replace(/\D/g, '').length < 10) return NextResponse.json({ ok: false }, { status: 422 });

  let resume: { name: string; type: string; data: string } | null = null;
  let file: { name: string; type: string; data: Buffer } | null = null;
  const f = fd.get('resume');
  if (f && typeof f !== 'string' && f.size > 0) {
    if (f.size > MAX || (f.type && !TYPES.has(f.type))) return NextResponse.json({ ok: false, error: 'file' }, { status: 422 });
    const buf = Buffer.from(await f.arrayBuffer());
    file = { name: f.name.slice(0, 120), type: f.type, data: buf };
    resume = { name: file.name, type: f.type, data: buf.toString('base64') };
  }

  const row = {
    kind: 'career',
    date: new Date().toISOString(),
    name,
    phone,
    city: clip(fd.get('city'), 40),
    role: clip(fd.get('role'), 80),
    experience: clip(fd.get('experience'), 40),
    source: clip(req.headers.get('referer'), 300),
  };

  const tasks: Promise<void>[] = [];
  const hook = process.env.LEADS_WEBHOOK_URL;
  if (hook) {
    tasks.push(
      fetch(hook, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...row, resume, secret: process.env.LEADS_WEBHOOK_SECRET ?? '' }),
        signal: AbortSignal.timeout(20000),
      }).then(async (r) => {
        // Apps Script answers 200 even when the script fails, so check its JSON.
        const out = (await r.json().catch(() => null)) as { ok?: boolean } | null;
        if (!r.ok || !out?.ok) throw new Error(`Sheets ${r.status} ${out ? JSON.stringify(out) : 'not JSON'}`);
      }),
    );
  }
  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chat } = process.env;
  if (token && chat) {
    const text = [
      '🟣 Кандидат (кар’єра)',
      `Ім'я: ${name}`,
      `Телефон: ${phone}`,
      row.city && `Місто: ${row.city}`,
      row.role && `Посада: ${row.role}`,
      row.experience && `Досвід: ${row.experience}`,
      file ? 'Резюме — у файлі' : 'Без резюме',
    ]
      .filter(Boolean)
      .join('\n');
    tasks.push(sendTelegram(token, chat, text, file));
  }

  if (tasks.length === 0) {
    console.warn('Candidate received but no destination is configured', row, resume?.name);
    return NextResponse.json({ ok: true, stored: false });
  }
  const results = await Promise.allSettled(tasks);
  const failed = results.filter((r): r is PromiseRejectedResult => r.status === 'rejected');
  if (failed.length) console.error('Candidate destination failed', failed.map((r) => String(r.reason)), row);
  if (failed.length === results.length) return NextResponse.json({ ok: false }, { status: 502 });
  return NextResponse.json({ ok: true });
}
