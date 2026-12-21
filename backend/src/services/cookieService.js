export const ADMIN_COOKIE_NAME = 'spk_admin_session';
export const ACCESS_TOKEN_MAX_AGE_SECONDS = 8 * 60 * 60;

export function readCookie(req, name = ADMIN_COOKIE_NAME) {
  const header = req.get('Cookie') || '';
  for (const item of header.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0 || item.slice(0, separator).trim() !== name) continue;
    try {
      return decodeURIComponent(item.slice(separator + 1).trim());
    } catch {
      return null;
    }
  }
  return null;
}

export function setAdminCookie(res, token, { production, sameSite }) {
  const secure = production || sameSite === 'None';
  const attributes = [
    `${ADMIN_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    `Max-Age=${ACCESS_TOKEN_MAX_AGE_SECONDS}`,
  ];
  if (secure) attributes.push('Secure');
  res.set('Set-Cookie', attributes.join('; '));
}

export function clearAdminCookie(res, { production, sameSite }) {
  const attributes = [
    `${ADMIN_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    `SameSite=${sameSite}`,
    'Max-Age=0',
    'Expires=Thu, 01 Jan 1970 00:00:00 GMT',
  ];
  if (production || sameSite === 'None') attributes.push('Secure');
  res.set('Set-Cookie', attributes.join('; '));
}
