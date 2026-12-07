import 'server-only';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/**
 * Instagram downloads each image from a public link at publishing time (copied from the Growlift panel). The links are
 * signed and expire (90 minutes by default), and the route only serves files listed in agenda.json.
 */

const MAX_TTL_S = 24 * 3600;
const sessionSecret = () => (process.env.SESSION_SECRET ?? '').trim();
const strong = () => sessionSecret().length >= 32;
const secret = () => createHash('sha256').update('smartball-publico:' + sessionSecret()).digest();
const sign = (rel: string, exp: number) => createHmac('sha256', secret()).update(`${rel}|${exp}`).digest('base64url');

export function signedContentUrl(origin: string, rel: string, opts: { ttlMinutes?: number } = {}, now = Date.now()) {
  if (!strong()) throw new Error('SESSION_SECRET ausente ou curto: não dá para assinar links.');
  const exp = Math.floor(now / 1000) + Math.min(opts.ttlMinutes ?? 90, MAX_TTL_S / 60) * 60;
  const p = rel.split('/').map(encodeURIComponent).join('/');
  return `${origin.replace(/\/$/, '')}/api/publico/${p}?e=${exp}&s=${sign(rel, exp)}`;
}

export function verifyContentLink(rel: string, e: string | null, s: string | null, now = Date.now()) {
  const exp = Number(e);
  if (!Number.isInteger(exp) || !s || !strong()) return false;
  const nowS = Math.floor(now / 1000);
  if (exp < nowS || exp > nowS + MAX_TTL_S) return false;
  const want = Buffer.from(sign(rel, exp));
  const got = Buffer.from(s);
  return want.length === got.length && timingSafeEqual(want, got);
}
