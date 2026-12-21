import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { requireTrustedOrigin } from '../middleware/security.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { createRecipe, deleteRecipe, getRecipeById, listRecipes, updateRecipe } from '../repositories/recipeRepository.js';

const recipeFields = {
  name: validators.requiredString({ max: 100 }),
  description: validators.requiredString({ max: 4000 }),
  cookingMethod: validators.requiredString({ max: 100 }),
  recommendedCutHint: validators.requiredString({ max: 2000 }),
  iconType: validators.optionalString({ max: 50 }),
};

const listQuery = {
  page: validators.positiveInteger({ required: false, max: 1000000 }),
  limit: validators.positiveInteger({ required: false, max: 100 }),
  search: validators.optionalString({ max: 100 }),
};

const paginationOptions = (query) => ({
  page: query.page ? Number(query.page) : 1,
  limit: query.limit ? Number(query.limit) : 20,
});

export function createRecipesRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);
  const requireOrigin = requireTrustedOrigin(config.frontendOrigin);

  router.get('/', validateRequest({ query: listQuery }), asyncHandler(async (req, res) => {
    const page = paginationOptions(req.query);
    const result = await listRecipes({ ...page, search: req.query.search?.trim() || undefined });
    res.status(200).json({
      success: true,
      message: 'Daftar masakan berhasil diambil.',
      data: { items: result.items, pagination: { ...page, total: result.total, totalPages: Math.ceil(result.total / page.limit) } },
    });
  }));

  router.get('/:id', validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const item = await getRecipeById(req.params.id);
    if (!item) throw new HttpError(404, 'Masakan tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Masakan berhasil diambil.', data: { item } });
  }));

  router.post('/', requireOrigin, authenticateAdmin, validateRequest({ body: recipeFields }), asyncHandler(async (req, res) => {
    const data = Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, value.trim()]));
    const item = await createRecipe({ id: randomUUID(), ...data });
    res.status(201).json({ success: true, message: 'Masakan berhasil ditambahkan.', data: { item } });
  }));

  router.put('/:id', requireOrigin, authenticateAdmin, validateRequest({ params: { id: validators.uuid() }, body: recipeFields }), asyncHandler(async (req, res) => {
    const data = Object.fromEntries(Object.entries(req.body).map(([key, value]) => [key, value.trim()]));
    const item = await updateRecipe(req.params.id, data);
    if (!item) throw new HttpError(404, 'Masakan tidak ditemukan.');
    res.status(200).json({ success: true, message: 'Masakan berhasil diperbarui.', data: { item } });
  }));

  router.delete('/:id', requireOrigin, authenticateAdmin, validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const deleted = await deleteRecipe(req.params.id);
    if (!deleted) throw new HttpError(404, 'Masakan tidak ditemukan.');
    res.status(204).end();
  }));

  return router;
}
