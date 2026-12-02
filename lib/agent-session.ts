import 'server-only';
import config from '@payload-config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { getPayload } from 'payload';
import type { Team } from '@/cms/payload-types';

// Agents sign in with their phone and a password set in «Команда». The session is a signed cookie
// (team id + expiry), separate from the admin's own login.

export const AGENT_COOKIE = 'sprava_agent';
export const REF_COOKIE = 'sprava_ref';
export const SESSION_DAYS = 30;
const CODE_RE = /^[a-z0-9]{6,16}$/;

const secret = () => process.env.PAYLOAD_SECRET || 'dev-secret';
const sign = (data: string) => createHmac('sha256', secret()).update(data).digest('base64url');

export function sessionValue(teamId: number | string): string {
  const exp = Date.now() + SESSION_DAYS * 86_400_000;
  const data = `${teamId}.${exp}`;
  return `${data}.${sign(data)}`;
}

function sessionTeamId(value: string | undefined): string | null {
  if (!value) return null;
  const [id, exp, sig] = value.split('.');
  if (!id || !exp || !sig || Number(exp) < Date.now()) return null;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`${id}.${exp}`));
  return a.length === b.length && timingSafeEqual(a, b) ? id : null;
}

const payload = () => getPayload({ config });

/** The signed-in agent, or null. Only agents still shown on the site and with a password can act. */
export async function agentFromSession(value: string | undefined): Promise<Team | null> {
  const id = sessionTeamId(value);
  if (!id) return null;
  const p = await payload();
  const doc = await p.findByID({ collection: 'team', id, depth: 1, overrideAccess: true }).catch(() => null);
  return doc && doc.active && doc.agentPassword ? doc : null;
}

/** The agent behind a share code in a client's link, or null. */
export async function agentFromCode(code: string | undefined): Promise<Team | null> {
  if (!code || !CODE_RE.test(code)) return null;
  const p = await payload();
  const doc = (
    await p.find({ collection: 'team', where: { shareCode: { equals: code } }, limit: 1, depth: 1, overrideAccess: true })
  ).docs[0];
  return doc && doc.active ? doc : null;
}

export const validCode = (code: string | undefined) => Boolean(code && CODE_RE.test(code));
