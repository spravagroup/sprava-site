import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AGENT_COOKIE, agentFromSession } from '@/lib/agent-session';

export const dynamic = 'force-dynamic';

/** Who is signed in as an agent: the share bar on object pages asks this. */
export async function GET() {
  const agent = await agentFromSession((await cookies()).get(AGENT_COOKIE)?.value);
  const headers = { 'cache-control': 'no-store' };
  if (!agent || !agent.shareCode) return NextResponse.json({ ok: false }, { status: 401, headers });
  return NextResponse.json({ ok: true, name: agent.name, code: agent.shareCode }, { headers });
}
