import assert from 'node:assert/strict';
import test from 'node:test';
import { renderPrintReport } from '../src/services/reportRenderer.js';

test('renders a standalone printable report and escapes snapshot text', () => {
  const html = renderPrintReport({
    id: '13a3b71d-0631-4f90-aeda-a4211f974596',
    createdAt: '2026-11-30T04:00:00.000Z',
    recipeName: 'Rendang',
    topCutName: 'Has Dalam',
    topCutCode: 'A1',
    sawScore: 0.8,
    snapshot: {
      computedAt: '2026-11-30T04:00:00.000Z',
      recipe: { name: '<script>alert(1)</script>', cookingMethod: 'Slow cook', recommendedCutHint: 'Cut & cook' },
      criteria: [{ id: 'c1', code: 'C1', name: 'Tenderness & <texture>', attribute: 'Benefit', weight: 1, scale: '1–5' }],
      alternatives: [{ id: 'a1', code: 'A1', name: 'Has Dalam' }],
      rankings: [{ rank: 1, id: 'a1', code: 'A1', name: 'Has Dalam', score: '0,8000', preferenceScore: 0.8, reason: 'Reason <unsafe>' }],
      decisionMatrix: { a1: { c1: 5 } },
      normalizedMatrix: { a1: { c1: 1 } },
      weightedMatrix: { a1: { c1: 1 } },
    },
  });

  assert.match(html, /<!doctype html>/i);
  assert.match(html, /@page \{ size: A4 landscape/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /Tenderness &amp; &lt;texture&gt;/);
  assert.match(html, /Reason &lt;unsafe&gt;/);
  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
});
