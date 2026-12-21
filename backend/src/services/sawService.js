import { calculateSAW } from '../domain/sawEngine.js';
import { HttpError } from '../lib/httpError.js';

export async function calculateRecipeRecommendation(connection, recipeId) {
  const [recipeRows] = await connection.execute(
    `SELECT id, name, description, cooking_method AS cookingMethod,
            recommended_cut_hint AS recommendedCutHint, icon_type AS iconType
     FROM recipes WHERE id = ? LIMIT 1`,
    [recipeId],
  );
  const recipe = recipeRows[0];
  if (!recipe) throw new HttpError(404, 'Jenis masakan tidak ditemukan.');

  const [alternatives] = await connection.execute(
    `SELECT id, code, name, texture, fat_level AS fatLevel,
            characteristics, best_uses AS bestUses
     FROM beef_cuts WHERE is_active = TRUE ORDER BY code ASC, id ASC`,
  );
  const [criteriaRows] = await connection.execute(
    `SELECT id, code, name, attribute, weight, scale, description
     FROM criteria WHERE is_active = TRUE ORDER BY code ASC, id ASC`,
  );
  const criteria = criteriaRows.map((criterion) => ({ ...criterion, weight: Number(criterion.weight) }));

  const [matrixRows] = await connection.execute(
    `SELECT dm.beef_cut_id AS beefCutId, dm.criterion_id AS criterionId, dm.score
     FROM decision_matrices dm
     INNER JOIN beef_cuts bc ON bc.id = dm.beef_cut_id AND bc.is_active = TRUE
     INNER JOIN criteria c ON c.id = dm.criterion_id AND c.is_active = TRUE
     ORDER BY dm.beef_cut_id ASC, dm.criterion_id ASC`,
  );
  const matrix = {};
  for (const row of matrixRows) {
    if (!matrix[row.beefCutId]) matrix[row.beefCutId] = {};
    matrix[row.beefCutId][row.criterionId] = Number(row.score);
  }

  const result = calculateSAW(alternatives, criteria, matrix);
  if (!result.success) {
    throw new HttpError(422, 'Data kriteria atau matriks belum valid untuk perhitungan SAW.', result.errors.map((message) => ({ message })));
  }

  return {
    recipe,
    criteria: result.criteria,
    alternatives: result.rankings.map((ranking) => ({
      rank: ranking.rank,
      ...ranking.alternative,
      preferenceScore: ranking.preferenceScore,
      displayScore: ranking.displayScore,
      contributions: ranking.contributions,
      justification: ranking.reason,
    })),
    rankings: result.rankings,
    rawMatrix: result.rawMatrix,
    extrema: result.extrema,
    normalizedMatrix: result.normalizedMatrix,
    weightedMatrix: result.weightedMatrix,
    justification: result.rankings[0]?.reason || '',
    tieBreakRule: 'Selisih preferensi <= 1e-9 dianggap seri; bandingkan kontribusi terbobot tertinggi, kemudian kode alternatif menaik.',
  };
}
