import { HttpError } from '../lib/httpError.js';
import { findUserById } from '../repositories/userRepository.js';
import { readCookie } from '../services/cookieService.js';
import { verifyAccessToken } from '../services/tokenService.js';

export function createAuthenticateAdmin(config) {
  return async (req, _res, next) => {
    try {
      const payload = verifyAccessToken(readCookie(req), config.jwtSecret);
      if (!payload) throw new HttpError(401, 'Sesi tidak valid atau telah berakhir.');
      const user = await findUserById(payload.sub);
      if (!user) throw new HttpError(401, 'Sesi tidak valid atau telah berakhir.');
      if (user.role !== 'ADMIN') throw new HttpError(403, 'Akses admin diperlukan.');
      req.user = { id: user.id, username: user.username, fullName: user.fullName, role: user.role };
      return next();
    } catch (error) {
      return next(error);
    }
  };
}
