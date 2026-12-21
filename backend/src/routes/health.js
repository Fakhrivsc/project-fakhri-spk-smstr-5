import { Router } from 'express';
import { getPool } from '../db/pool.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.status(200).json({ success: true, message: 'Backend aktif.', data: { status: 'ok' } });
});

healthRouter.get('/ready', async (_req, res, next) => {
  try {
    await getPool().execute('SELECT 1');
    res.status(200).json({ success: true, message: 'Backend siap.', data: { status: 'ready', database: 'connected' } });
  } catch {
    res.status(503).json({
      success: false,
      message: 'Database belum siap.',
      errors: [],
    });
  }
});
