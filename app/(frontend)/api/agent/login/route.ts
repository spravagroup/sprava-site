import config from '@payload-config';
import { NextResponse } from 'next/server';
import { getPayload } from 'payload';
import { verifyPassword } from '@/lib/agent-password';
import { AGENT_COOKIE, SESSION_DAYS, sessionValue } from '@/lib/agent-session';
import { phoneKey } from '@/lib/cms';

// Agent sign-in: phone + password from «Команда». A failed try waits, and an address that keeps
// failing is held back for a while (per server instance).
const fails = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now();
  const f = fails.get(ip);
  if (f && f.until > now) return NextResponse.json({ ok: false, error: 'wait' }, { status: 429 });

  let body: { phone?: unknown; password?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const key = phoneKey(String(body.phone ?? '').slice(0, 30));
  const password = String(body.password ?? '').trim().slice(0, 200);

  let agent: { id: number | string; name: string } | null = null;
  if (key.length === 9 && password) {
    const p = await getPayload({ config });
    const docs = (
      await p.find({ collection: 'team', limit: 200, depth: 0, overrideAccess: true, where: { active: { equals: true }, agentPassword: { exists: true } } })
    ).docs;
    const doc = docs.find((d) => phoneKey(d.phone) === key && verifyPassword(password, d.agentPassword));
    if (doc) agent = { id: doc.id, name: doc.name };
  }

  if (!agent) {
    const n = (f?.n ?? 0) + 1;
    fails.set(ip, { n, until: n >= 5 ? now + 10 * 60_000 : 0 });
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ ok: false, error: 'wrong' }, { status: 401 });
  }
  fails.delete(ip);
  const res = NextResponse.json({ ok: true, name: agent.name });
  res.cookies.set(AGENT_COOKIE, sessionValue(agent.id), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_DAYS * 86_400,
  });
  return res;
}
