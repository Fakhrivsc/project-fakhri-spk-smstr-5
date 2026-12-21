import { logger } from '../lib/logger.js';

export function requestLogger(req, res, next) {
  const startedAt = Date.now();
  res.once('finish', () => {
    logger.info('Permintaan HTTP selesai.', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });
  next();
}
