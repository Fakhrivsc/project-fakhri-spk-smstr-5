export function createHistorySnapshot(calculation, computedAt = new Date().toISOString()) {
  return structuredClone({
    schemaVersion: 1,
    algorithm: 'Simple Additive Weighting (SAW)',
    computedAt,
    recipe: calculation.recipe,
    criteria: calculation.criteria,
    alternatives: calculation.alternatives,
    rankings: calculation.rankings.map((ranking) => ({
      rank: ranking.rank,
      id: ranking.alternative.id,
      code: ranking.alternative.code,
      name: ranking.alternative.name,
      preferenceScore: ranking.preferenceScore,
      score: ranking.displayScore,
      reason: ranking.reason,
      contributions: ranking.contributions,
    })),
    decisionMatrix: calculation.rawMatrix,
    extrema: calculation.extrema,
    normalizedMatrix: calculation.normalizedMatrix,
    weightedMatrix: calculation.weightedMatrix,
    tieBreakRule: calculation.tieBreakRule,
  });
}
