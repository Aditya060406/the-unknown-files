import crypto from 'node:crypto';
import { getOrganizerPasskey } from './evaluator.js';

export const ORG_COOKIE_NAME = 'uf047_org_session';
const TEAM_TOKEN_PREFIX = 'uf047team';

function getAuthSecret() {
  return (
    process.env.ANALYTICS_SECRET ||
    process.env.PROGRESSION_SECRET ||
    getOrganizerPasskey()
  );
}

function safeEqual(a, b) {
  const bufA = Buffer.from(String(a || ''));
  const bufB = Buffer.from(String(b || ''));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function verifyOrganizerPasskeyInput(input) {
  const expected = process.env.ANALYTICS_PASSKEY || getOrganizerPasskey();
  return safeEqual(String(input || '').trim(), expected);
}

export function createOrganizerSessionToken() {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'organizer',
      caseId: 'UF-047',
      iat: Date.now(),
      exp: Date.now() + 1000 * 60 * 60 * 14, // 14 hours event window
    }),
    'utf-8'
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`org:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyOrganizerSessionToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return false;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`org:${payload}`)
    .digest('base64url');

  if (!safeEqual(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    return (
      parsed?.role === 'organizer' &&
      parsed?.caseId === 'UF-047' &&
      Number(parsed?.exp || 0) > Date.now()
    );
  } catch {
    return false;
  }
}

export function parseCookies(cookieHeader) {
  const map = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return map;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    map[key] = val;
  }
  return map;
}

export function isOrganizerRequestAuthorized(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (verifyOrganizerSessionToken(token)) return true;
  }
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const queryToken = url.searchParams.get('token');
    if (queryToken && verifyOrganizerSessionToken(queryToken)) return true;
  } catch {
    // Ignore malformed URL
  }
  return false;
}

export function buildOrganizerCookieHeader(token, maxAgeSeconds = 50400) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const parts = [
    `${ORG_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`,
  ];
  if (isProd) parts.push('Secure');
  return parts.join('; ');
}

export function signTeamToken(input) {
  const payloadObj =
    typeof input === 'string'
      ? { kind: TEAM_TOKEN_PREFIX, teamId: input, memberName: '', role: 'leader', iat: Date.now() }
      : {
          kind: TEAM_TOKEN_PREFIX,
          teamId: input.teamId,
          memberName: String(input.memberName || '').trim(),
          role: input.role === 'member' ? 'member' : 'leader',
          iat: Date.now(),
        };

  const payload = Buffer.from(JSON.stringify(payloadObj), 'utf-8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`team:${payload}`)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyTeamToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(`team:${payload}`)
    .digest('base64url');

  if (!safeEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf-8'));
    if (parsed?.kind !== TEAM_TOKEN_PREFIX || typeof parsed.teamId !== 'string') {
      return null;
    }
    return {
      teamId: parsed.teamId,
      memberName: String(parsed.memberName || '').trim(),
      role: parsed.role === 'member' ? 'member' : 'leader',
    };
  } catch {
    return null;
  }
}
