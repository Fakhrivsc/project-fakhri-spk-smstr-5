import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { findUserByUsername } from '../repositories/userRepository.js';
import { clearAdminCookie, setAdminCookie } from '../services/cookieService.js';
import { createAccessToken } from '../services/tokenService.js';
import { requireTrustedOrigin } from '../middleware/security.js';

const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 10);
const loginAttempts = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

function loginRateLimit(req, res, next) {
  const now = Date.now();
  const key = req.ip;
  const current = loginAttempts.get(key);
  if (current && current.resetAt <= now) loginAttempts.delete(key);
  const active = loginAttempts.get(key);
  if (active?.count >= MAX_LOGIN_ATTEMPTS) {
    return res.status(429).json({ success: false, message: 'Terlalu banyak percobaan login. Coba lagi nanti.', errors: [] });
  }
  req.loginRateKey = key;
  return next();
}

export function createAuthRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);

  router.use((_req, res, next) => {
    res.set('Cache-Control', 'no-store');
    next();
  });

  router.post('/login', requireOrigin, loginRateLimit, validateRequest({
    body: {
      username: validators.requiredString({ max: 50 }),
      password: (value, { present }) => present && typeof value === 'string' && value.length > 0 && Buffer.byteLength(value, 'utf8') <= 72
        ? null
        : 'Kata sandi tidak valid.',
    },
  }), asyncHandler(async (req, res) => {
    const username = req.body.username.trim();
    const user = await findUserByUsername(username);
    const passwordHash = user?.passwordHash || dummyPasswordHash;
    const passwordValid = await bcrypt.compare(req.body.password, passwordHash);
    if (!user || !passwordValid || user.role !== 'ADMIN') {
      const current = loginAttempts.get(req.loginRateKey);
      const count = current && current.resetAt > Date.now() ? current.count : 0;
      loginAttempts.set(req.loginRateKey, { count: count + 1, resetAt: current?.resetAt > Date.now() ? current.resetAt : Date.now() + LOGIN_WINDOW_MS });
      throw new HttpError(401, 'Nama pengguna atau kata sandi tidak valid.');
    }

    loginAttempts.delete(req.loginRateKey);
    const token = createAccessToken(user, config.jwtSecret);
    setAdminCookie(res, token, { production: config.nodeEnv === 'production', sameSite: config.cookieSameSite });
    res.status(200).json({
      success: true,
      message: 'Login berhasil.',
      data: { user: { id: user.id, username: user.username, fullName: user.fullName, role: user.role } },
    });
  }));

  router.post('/logout', requireOrigin, (_req, res) => {
    clearAdminCookie(res, { production: config.nodeEnv === 'production', sameSite: config.cookieSameSite });
    res.status(200).json({ success: true, message: 'Logout berhasil.', data: null });
  });

  router.get('/me', authenticateAdmin, (req, res) => {
    res.status(200).json({ success: true, message: 'Identitas admin berhasil diambil.', data: { user: req.user } });
  });

  return router;
}
