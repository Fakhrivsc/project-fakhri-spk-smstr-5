import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { withTransaction } from '../db/pool.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { calculateRecipeRecommendation } from '../services/sawService.js';

export function createSawRouter() {
  const router = Router();
  router.post('/calculate', validateRequest({ body: { recipeId: validators.uuid() } }), asyncHandler(async (req, res) => {
    const result = await withTransaction((connection) => calculateRecipeRecommendation(connection, req.body.recipeId));
    res.status(200).json({ success: true, message: 'Perhitungan SAW berhasil.', data: result });
  }));
  return router;
}
