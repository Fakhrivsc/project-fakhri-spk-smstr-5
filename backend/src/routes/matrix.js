import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { requireTrustedOrigin } from '../middleware/security.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { listMatrix, saveFullMatrix } from '../repositories/matrixRepository.js';

const matrixEntries = (value, { present }) => {
  if (!present || !Array.isArray(value) || value.length > 5000) return 'scores harus berupa daftar pasangan matriks yang valid.';
  for (const entry of value) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return 'Setiap nilai matriks harus berupa objek.';
    if (Object.keys(entry).some((key) => !['beefCutId', 'criterionId', 'score'].includes(key))) return 'Field nilai matriks tidak dikenal.';
    if (validators.uuid()(entry.beefCutId, { present: Object.hasOwn(entry, 'beefCutId') })) return 'beefCutId harus berupa UUID.';
    if (validators.uuid()(entry.criterionId, { present: Object.hasOwn(entry, 'criterionId') })) return 'criterionId harus berupa UUID.';
    if (typeof entry.score !== 'number' || !Number.isFinite(entry.score) || entry.score < 1 || entry.score > 5) {
      return 'score harus berupa angka 1 sampai 5.';
    }
  }
  return null;
};

const listQuery = {
  beefCutId: validators.uuid({ required: false }),
  criterionId: validators.uuid({ required: false }),
  page: validators.positiveInteger({ required: false, max: 1000000 }),
  limit: validators.positiveInteger({ required: false, max: 100 }),
};

export function createMatrixRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);

  router.get('/', validateRequest({ query: listQuery }), asyncHandler(async (req, res) => {
    const page = req.query.page ? Number(req.query.page) : 1;
    const limit = req.query.limit ? Number(req.query.limit) : 100;
    const result = await listMatrix({
      beefCutId: req.query.beefCutId,
      criterionId: req.query.criterionId,
      page,
      limit,
    });
    res.status(200).json({
      success: true,
      message: 'Matriks keputusan berhasil diambil.',
      data: { items: result.items, pagination: { page, limit, total: result.total, totalPages: Math.ceil(result.total / limit) } },
    });
  }));

  router.put('/', requireOrigin, authenticateAdmin, validateRequest({ body: { scores: matrixEntries } }), asyncHandler(async (req, res) => {
    const result = await saveFullMatrix(req.body.scores);
    res.status(200).json({ success: true, message: 'Matriks keputusan berhasil disimpan.', data: result });
  }));

  return router;
}
