import { randomUUID } from 'node:crypto';
import { execute, withTransaction } from '../db/pool.js';
import { HttpError } from '../lib/httpError.js';

export async function listMatrix({ beefCutId, criterionId, page, limit }) {
  const conditions = [];
  const values = [];
  if (beefCutId) {
    conditions.push('dm.beef_cut_id = ?');
    values.push(beefCutId);
  }
  if (criterionId) {
    conditions.push('dm.criterion_id = ?');
    values.push(criterionId);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;
  const [[rows], [countRows]] = await Promise.all([
    execute(
      `SELECT dm.beef_cut_id AS beefCutId, dm.criterion_id AS criterionId, dm.score, dm.updated_at AS updatedAt
       FROM decision_matrices dm
       INNER JOIN beef_cuts bc ON bc.id = dm.beef_cut_id AND bc.is_active = TRUE
       INNER JOIN criteria c ON c.id = dm.criterion_id AND c.is_active = TRUE
       ${where}
       ORDER BY dm.beef_cut_id ASC, dm.criterion_id ASC LIMIT ? OFFSET ?`,
      [...values, limit, offset],
    ),
    execute(`SELECT COUNT(*) AS total FROM decision_matrices dm
             INNER JOIN beef_cuts bc ON bc.id = dm.beef_cut_id AND bc.is_active = TRUE
             INNER JOIN criteria c ON c.id = dm.criterion_id AND c.is_active = TRUE ${where}`, values),
  ]);
  return { items: rows.map((row) => ({ ...row, score: Number(row.score) })), total: Number(countRows[0].total) };
}

export async function saveFullMatrix(scores) {
  return withTransaction(async (connection) => {
    const [cutRows] = await connection.execute('SELECT id FROM beef_cuts WHERE is_active = TRUE ORDER BY id FOR UPDATE');
    const [criterionRows] = await connection.execute('SELECT id FROM criteria WHERE is_active = TRUE ORDER BY id FOR UPDATE');
    const cutIds = cutRows.map((row) => row.id);
    const criterionIds = criterionRows.map((row) => row.id);
    if (!cutIds.length || !criterionIds.length) throw new HttpError(422, 'Matriks memerlukan potongan daging dan kriteria aktif.');

    const expected = new Set(cutIds.flatMap((cutId) => criterionIds.map((criterionId) => `${cutId}:${criterionId}`)));
    const received = new Set();
    if (!Array.isArray(scores) || scores.length !== expected.size) {
      throw new HttpError(422, 'Matriks harus memuat satu nilai untuk setiap pasangan potongan-kriteria aktif.');
    }
    for (const entry of scores) {
      const key = `${entry.beefCutId}:${entry.criterionId}`;
      if (!expected.has(key) || received.has(key)) throw new HttpError(422, 'Matriks berisi pasangan tidak dikenal atau duplikat.');
      if (typeof entry.score !== 'number' || !Number.isFinite(entry.score) || entry.score < 1 || entry.score > 5) {
        throw new HttpError(422, 'Nilai matriks harus berupa angka 1 sampai 5.');
      }
      if (Math.abs(entry.score * 100 - Math.round(entry.score * 100)) > 1e-8) {
        throw new HttpError(422, 'Nilai matriks hanya mendukung maksimal dua angka desimal.');
      }
      received.add(key);
    }

    for (const { beefCutId, criterionId, score } of scores) {
      await connection.execute(
        `INSERT INTO decision_matrices (id, beef_cut_id, criterion_id, score)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE score = ?`,
        [randomUUID(), beefCutId, criterionId, score.toFixed(2), score.toFixed(2)],
      );
    }
    return { saved: scores.length };
  });
}
