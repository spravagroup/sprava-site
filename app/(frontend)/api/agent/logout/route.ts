import { NextResponse } from 'next/server';
import { AGENT_COOKIE } from '@/lib/agent-session';

export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(AGENT_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
