import { createHmac, timingSafeEqual } from 'node:crypto';

const encode = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');

export function createAccessToken(user, secret, now = Math.floor(Date.now() / 1000)) {
  const header = encode({ alg: 'HS256', typ: 'JWT' });
  const payload = encode({
    sub: user.id,
    role: user.role,
    iat: now,
    exp: now + 8 * 60 * 60,
  });
  const signingInput = `${header}.${payload}`;
  const signature = createHmac('sha256', secret).update(signingInput).digest('base64url');
  return `${signingInput}.${signature}`;
}

export function verifyAccessToken(token, secret, now = Math.floor(Date.now() / 1000)) {
  if (typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [headerPart, payloadPart, signaturePart] = parts;
  const expected = createHmac('sha256', secret).update(`${headerPart}.${payloadPart}`).digest();
  let supplied;
  let header;
  let payload;
  try {
    supplied = Buffer.from(signaturePart, 'base64url');
    header = JSON.parse(Buffer.from(headerPart, 'base64url').toString('utf8'));
    payload = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
  if (header.alg !== 'HS256' || header.typ !== 'JWT') return null;
  if (typeof payload.sub !== 'string' || !Number.isInteger(payload.exp) || payload.exp <= now) return null;
  return payload;
}
