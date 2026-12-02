import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Agent passwords are set by the admin in «Команда» and stored only as a scrypt hash.
const PREFIX = 'scrypt$';

export const isHashed = (v: unknown): boolean => typeof v === 'string' && v.startsWith(PREFIX);

export function hashPassword(plain: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(plain, salt, 32);
  return `${PREFIX}${salt.toString('base64')}$${hash.toString('base64')}`;
}

export function verifyPassword(plain: string, stored: string | null | undefined): boolean {
  if (!plain || !stored || !isHashed(stored)) return false;
  const [, salt, hash] = stored.split('$');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'base64');
  const actual = scryptSync(plain, Buffer.from(salt, 'base64'), expected.length);
  return timingSafeEqual(actual, expected);
}

/** A random code for the agent's share links: 8 lowercase letters and digits, hard to guess. */
export function newShareCode(): string {
  const abc = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from(randomBytes(8), (b) => abc[b % abc.length]).join('');
}
