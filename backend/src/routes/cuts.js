import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { requireTrustedOrigin } from '../middleware/security.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { createBeefCut, deleteBeefCut, getBeefCutById, listBeefCuts, updateBeefCut } from '../repositories/cutRepository.js';

const cutFields = {
  code: validators.requiredString({ max: 10 }),
  name: validators.requiredString({ max: 100 }),
  texture: validators.requiredString({ max: 50 }),
  fatLevel: validators.requiredString({ max: 50 }),
  characteristics: validators.requiredString({ max: 2000 }),
  bestUses: validators.requiredString({ max: 2000 }),
  isActive: validators.boolean({ required: false }),
};

const listQuery = {
  active: validators.enumValue(['true', 'false'], { required: false }),
  page: validators.positiveInteger({ required: false, max: 1000000 }),
  limit: validators.positiveInteger({ required: false, max: 100 }),
  search: validators.optionalString({ max: 100 }),
};

const paginationOptions = (query) => ({
  page: query.page ? Number(query.page) : 1,
  limit: query.limit ? Number(query.limit) : 20,
});

export function createCutsRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);

  router.get('/', validateRequest({ query: listQuery }), asyncHandler(async (req, res) => {
    const page = paginationOptions(req.query);
    const active = req.query.active === undefined ? true : req.query.active === 'true';
    const result = await listBeefCuts({ ...page, active, search: req.query.search?.trim() || undefined });
    res.status(200).json({
      success: true,
      message: 'Daftar potongan daging berhasil diambil.',
      data: { items: result.items, pagination: { ...page, total: result.total, totalPages: Math.ceil(result.total / page.limit) } },
    });
  }));

  router.get('/:id', validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const item = await getBeefCutById(req.params.id);
    if (!item) throw new HttpError(404, 'Potongan daging tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Potongan daging berhasil diambil.', data: { item } });
  }));

  router.post('/', requireOrigin, authenticateAdmin, validateRequest({ body: cutFields }), asyncHandler(async (req, res) => {
    const data = Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const item = await createBeefCut({ id: randomUUID(), ...data });
    res.status(201).json({ success: true, message: 'Potongan daging berhasil ditambahkan.', data: { item } });
  }));

  router.put('/:id', requireOrigin, authenticateAdmin, validateRequest({ params: { id: validators.uuid() }, body: cutFields }), asyncHandler(async (req, res) => {
    const data = Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value]));
    const item = await updateBeefCut(req.params.id, data);
    if (!item) throw new HttpError(404, 'Potongan daging tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Potongan daging berhasil diperbarui.', data: { item } });
  }));

  router.delete('/:id', requireOrigin, authenticateAdmin, validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const deleted = await deleteBeefCut(req.params.id);
    if (!deleted) throw new HttpError(404, 'Potongan daging tidak ditemukan.');
    res.status(204).end();
  }));

  return router;
}
