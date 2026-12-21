import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { withTransaction } from '../db/pool.js';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { requireTrustedOrigin } from '../middleware/security.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { deleteAllHistory, deleteHistoryById, getPublicHistoryById, insertHistory, listHistory } from '../repositories/historyRepository.js';
import { createHistorySnapshot } from '../services/historySnapshot.js';
import { calculateRecipeRecommendation } from '../services/sawService.js';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const dateValue = (value, { present }) => {
  if (!present) return null;
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return 'Tanggal harus memakai format YYYY-MM-DD.';
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value ? null : 'Tanggal tidak valid.';
};

const historyQuery = {
  page: validators.positiveInteger({ required: false, max: 1000000 }),
  limit: validators.positiveInteger({ required: false, max: 100 }),
  search: validators.optionalString({ max: 100 }),
  recipeId: validators.uuid({ required: false }),
  from: dateValue,
  to: dateValue,
};

const createRateLimiter = (max, windowMs) => {
  const attempts = new Map();
  return (req, res, next) => {
    const now = Date.now();
    if (attempts.size > 1000) {
      for (const [key, entry] of attempts) if (entry.resetAt <= now) attempts.delete(key);
    }
    const key = req.ip;
    const entry = attempts.get(key);
    if (entry && entry.resetAt > now && entry.count >= max) {
      res.set('Retry-After', String(Math.ceil((entry.resetAt - now) / 1000)));
      return res.status(429).json({ success: false, message: 'Terlalu banyak penyimpanan riwayat. Coba lagi nanti.', errors: [] });
    }
    const active = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + windowMs };
    active.count += 1;
    attempts.set(key, active);
    return next();
  };
};

export function createHistoryRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);
  const saveRateLimit = createRateLimiter(20, 60 * 60 * 1000);

  router.get('/', validateRequest({ query: historyQuery }), asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    if (from && to && from > to) throw new HttpError(400, 'Rentang tanggal tidak valid: from harus sebelum atau sama dengan to.');
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 20;
    const result = await listHistory({
      page,
      limit,
      search: req.query.search?.trim() || undefined,
      recipeId: req.query.recipeId,
      from,
      to,
    });
    res.status(200).json({
      success: true,
      message: 'Riwayat perhitungan berhasil diambil.',
      data: { items: result.items, pagination: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) } },
    });
  }));

  router.post('/', requireOrigin, saveRateLimit, validateRequest({ body: { recipeId: validators.uuid() } }), asyncHandler(async (req, res) => {
    const item = await withTransaction(async (connection) => {
      const calculation = await calculateRecipeRecommendation(connection, req.body.recipeId);
      const snapshot = createHistorySnapshot(calculation);
      return insertHistory(connection, { id: randomUUID(), calculation, snapshot });
    });
    res.status(201).json({ success: true, message: 'Hasil SAW dihitung ulang dan disimpan ke riwayat.', data: { item } });
  }));

  router.get('/:id', validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const item = await getPublicHistoryById(req.params.id);
    if (!item) throw new HttpError(404, 'Riwayat tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Snapshot riwayat berhasil diambil.', data: { item } });
  }));

  router.delete('/', requireOrigin, authenticateAdmin, asyncHandler(async (_req, res) => {
    const deletedCount = await deleteAllHistory();
    res.status(200).json({ success: true, message: 'Seluruh riwayat berhasil dihapus.', data: { deletedCount } });
  }));

  router.delete('/:id', requireOrigin, authenticateAdmin, validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const deleted = await deleteHistoryById(req.params.id);
    if (!deleted) throw new HttpError(404, 'Riwayat tidak ditemukan.');
    res.status(204).end();
  }));

  return router;
}
