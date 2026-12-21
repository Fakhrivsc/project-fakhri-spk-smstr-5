import assert from 'node:assert/strict';
import test from 'node:test';
import { createHistorySnapshot } from '../src/services/historySnapshot.js';

test('stores immutable calculation inputs and full precision outputs in the history snapshot', () => {
  const calculation = {
    recipe: { id: 'recipe-id', name: 'Rendang', cookingMethod: 'Slow cook' },
    criteria: [{ id: 'criterion-id', code: 'C1', weight: 0.3, normalizedWeight: 0.3 }],
    alternatives: [{ rank: 1, id: 'cut-id', code: 'A1', name: 'Has Dalam', preferenceScore: 0.3333333333333333 }],
    rankings: [{
      rank: 1,
      alternative: { id: 'cut-id', code: 'A1', name: 'Has Dalam' },
      preferenceScore: 0.3333333333333333,
      displayScore: '0,3333',
      reason: 'Alasan terukur',
      contributions: [{ critId: 'criterion-id', rawValue: 5, normalizedValue: 1, weightedValue: 0.3 }],
    }],
    rawMatrix: { 'cut-id': { 'criterion-id': 5 } },
    extrema: { 'criterion-id': { min: 5, max: 5, isIdentical: true } },
    normalizedMatrix: { 'cut-id': { 'criterion-id': 1 } },
    weightedMatrix: { 'cut-id': { 'criterion-id': 0.3 } },
    tieBreakRule: 'test rule',
  };

  const snapshot = createHistorySnapshot(calculation, '2026-11-30T00:00:00.000Z');
  calculation.recipe.name = 'Nama baru';
  calculation.rawMatrix['cut-id']['criterion-id'] = 1;

  assert.equal(snapshot.schemaVersion, 1);
  assert.equal(snapshot.computedAt, '2026-11-30T00:00:00.000Z');
  assert.equal(snapshot.recipe.name, 'Rendang');
  assert.equal(snapshot.decisionMatrix['cut-id']['criterion-id'], 5);
  assert.equal(snapshot.rankings[0].preferenceScore, 0.3333333333333333);
  assert.equal(JSON.parse(JSON.stringify(snapshot)).rankings[0].reason, 'Alasan terukur');
});
