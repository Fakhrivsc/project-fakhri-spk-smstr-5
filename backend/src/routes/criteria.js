import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { requireTrustedOrigin } from '../middleware/security.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import {
  createCriterion,
  deleteCriterion,
  getCriterionById,
  listCriteria,
  setAllCriterionWeights,
  updateCriterion,
} from '../repositories/criteriaRepository.js';

const weightEntries = (value, { present }) => {
  if (!present || !Array.isArray(value) || value.length > 500) return 'Harus berupa daftar bobot yang valid.';
  for (const entry of value) {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return 'Setiap bobot harus berupa objek.';
    if (Object.keys(entry).some((key) => !['criterionId', 'weight'].includes(key))) return 'Field bobot tidak dikenal.';
    if (validators.uuid()(entry.criterionId, { present: Object.hasOwn(entry, 'criterionId') })) return 'criterionId harus berupa UUID.';
    if (typeof entry.weight !== 'number' || !Number.isFinite(entry.weight) || entry.weight <= 0 || entry.weight > 1) {
      return 'Setiap bobot harus berupa angka lebih dari 0 dan maksimal 1.';
    }
  }
  return null;
};
const optionalWeightEntries = (value, context) => context.present ? weightEntries(value, context) : null;

const weightValue = (value, { present }) => present && typeof value === 'number' && Number.isFinite(value) && value > 0 && value <= 1
  ? null
  : 'Bobot harus berupa angka lebih dari 0 dan maksimal 1.';
const optionalWeightValue = (value, context) => context.present ? weightValue(value, context) : null;

const criterionFields = {
  code: validators.requiredString({ max: 10 }),
  name: validators.requiredString({ max: 100 }),
  attribute: validators.enumValue(['Benefit', 'Cost']),
  scale: validators.requiredString({ max: 100 }),
  description: validators.requiredString({ max: 4000 }),
};

export function createCriteriaRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);

  router.get('/', asyncHandler(async (_req, res) => {
    const items = await listCriteria();
    res.status(200).json({ success: true, message: 'Daftar kriteria berhasil diambil.', data: { items } });
  }));

  router.put('/weights', requireOrigin, authenticateAdmin, validateRequest({ body: { weights: weightEntries } }), asyncHandler(async (req, res) => {
    const items = await setAllCriterionWeights(req.body.weights);
    res.status(200).json({ success: true, message: 'Bobot seluruh kriteria berhasil disimpan.', data: { items } });
  }));

  router.post('/', requireOrigin, authenticateAdmin, validateRequest({
    body: { ...criterionFields, weight: weightValue, weights: weightEntries },
  }), asyncHandler(async (req, res) => {
    const item = await createCriterion({
      ...Object.fromEntries(Object.entries(req.body).filter(([key]) => key !== 'weights').map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])),
      weights: req.body.weights,
    });
    res.status(201).json({ success: true, message: 'Kriteria berhasil ditambahkan.', data: { item } });
  }));

  router.put('/:id', requireOrigin, authenticateAdmin, validateRequest({
    params: { id: validators.uuid() },
    body: { ...criterionFields, weight: optionalWeightValue, weights: optionalWeightEntries },
  }), asyncHandler(async (req, res) => {
    const weightsArePresent = Object.hasOwn(req.body, 'weight') || Object.hasOwn(req.body, 'weights');
    if (weightsArePresent && (!Object.hasOwn(req.body, 'weight') || !Object.hasOwn(req.body, 'weights'))) {
      throw new HttpError(400, 'Perubahan bobot harus menyertakan weight dan daftar weights lengkap.');
    }
    const data = Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const item = await updateCriterion(req.params.id, data);
    if (!item) throw new HttpError(404, 'Kriteria tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Kriteria berhasil diperbarui.', data: { item } });
  }));

  router.delete('/:id', requireOrigin, authenticateAdmin, validateRequest({
    params: { id: validators.uuid() },
    body: { weights: weightEntries },
  }), asyncHandler(async (req, res) => {
    const deleted = await deleteCriterion(req.params.id, req.body.weights);
    if (!deleted) throw new HttpError(404, 'Kriteria tidak ditemukan.');
    res.status(204).end();
  }));

  router.get('/:id', validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const item = await getCriterionById(req.params.id);
    if (!item || !item.isActive) throw new HttpError(404, 'Kriteria tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Kriteria berhasil diambil.', data: { item } });
  }));

  return router;
}
