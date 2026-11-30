import { NextResponse } from 'next/server';

// Candidate forms go to the same Google Apps Script web app as leads (LEADS_WEBHOOK_URL),
// with kind "career"; the script saves the resume to Drive and appends a row to the Candidates sheet.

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
  const f = fd.get('resume');
  if (f && typeof f !== 'string' && f.size > 0) {
    if (f.size > MAX || (f.type && !TYPES.has(f.type))) return NextResponse.json({ ok: false, error: 'file' }, { status: 422 });
    resume = { name: f.name.slice(0, 120), type: f.type, data: Buffer.from(await f.arrayBuffer()).toString('base64') };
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

  if (!process.env.LEADS_WEBHOOK_URL) {
    console.warn('Candidate received but LEADS_WEBHOOK_URL is not set', row, resume?.name);
    return NextResponse.json({ ok: true, stored: false });
  }
  try {
    const r = await fetch(process.env.LEADS_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...row, resume, secret: process.env.LEADS_WEBHOOK_SECRET ?? '' }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) throw new Error(`Sheets ${r.status}`);
  } catch (e) {
    console.error('Candidate delivery failed', e, row);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
