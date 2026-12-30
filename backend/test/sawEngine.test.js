import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateSAW } from '../src/domain/sawEngine.js';
import { INDEPENDENT_BENCHMARK as benchmark } from '../test-fixtures/sawBenchmark.js';

test('matches the independent manual benchmark ranking and scores', () => {
  const result = calculateSAW(benchmark.alternatives, benchmark.criteria, benchmark.matrix);
  assert.equal(result.success, true);
  for (const expected of benchmark.expectedRankings) {
    const actual = result.rankings.find((row) => row.alternative.code === expected.code);
    assert.ok(actual, `missing ranking for ${expected.code}`);
    assert.equal(actual.rank, expected.rank);
    assert.ok(Math.abs(actual.preferenceScore - expected.score) < 1e-12);
  }
});

test('uses benefit and cost normalization formulas', () => {
  const result = calculateSAW(benchmark.alternatives, benchmark.criteria, benchmark.matrix);
  assert.equal(result.normalizedMatrix['cut-1']['crit-1'], 1);
  assert.equal(result.normalizedMatrix['cut-1']['crit-2'], 0.5);
  assert.equal(result.normalizedMatrix['cut-5']['crit-2'], 1);
});

test('normalizes a criterion with identical values to one for every alternative', () => {
  const matrix = Object.fromEntries(benchmark.alternatives.map((alternative) => [
    alternative.id,
    { ...benchmark.matrix[alternative.id], 'crit-4': 4 },
  ]));
  const result = calculateSAW(benchmark.alternatives, benchmark.criteria, matrix);
  assert.equal(result.success, true);
  for (const alternative of benchmark.alternatives) assert.equal(result.normalizedMatrix[alternative.id]['crit-4'], 1);
});

test('rejects a zero Cost value before division', () => {
  const matrix = {
    ...benchmark.matrix,
    'cut-1': { ...benchmark.matrix['cut-1'], 'crit-2': 0 },
  };
  const result = calculateSAW(benchmark.alternatives, benchmark.criteria, matrix);
  assert.equal(result.success, false);
  assert.ok(result.errors.some((message) => message.includes('pembagian dengan nol')));
});

test('rejects missing matrix values and invalid weight totals', () => {
  const missing = { ...benchmark.matrix, 'cut-1': { 'crit-1': 5 } };
  const missingResult = calculateSAW(benchmark.alternatives, benchmark.criteria, missing);
  assert.equal(missingResult.success, false);
  assert.ok(missingResult.errors.some((message) => message.includes('belum diisi')));

  const invalidCriteria = benchmark.criteria.map((criterion, index) => index === 0
    ? { ...criterion, weight: 0.4 }
    : criterion);
  const weightResult = calculateSAW(benchmark.alternatives, invalidCriteria, benchmark.matrix);
  assert.equal(weightResult.success, false);
  assert.ok(weightResult.errors.some((message) => message.includes('Total bobot')));
});

test('breaks exact preference ties deterministically by alternative code', () => {
  const alternatives = [
    { id: 'b', code: 'B2', name: 'Alternatif B2' },
    { id: 'a', code: 'A1', name: 'Alternatif A1' },
  ];
  const result = calculateSAW(alternatives, [
    { id: 'c', code: 'C1', name: 'Kriteria tunggal', attribute: 'Benefit', weight: 1 },
  ], { a: { c: 4 }, b: { c: 4 } });
  assert.equal(result.success, true);
  assert.deepEqual(result.rankings.map((row) => row.alternative.code), ['A1', 'B2']);
});
