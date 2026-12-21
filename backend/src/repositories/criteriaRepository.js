import { randomUUID } from 'node:crypto';
import { execute, withTransaction } from '../db/pool.js';
import { HttpError } from '../lib/httpError.js';

const criteriaSelect = `
  SELECT id, code, name, attribute, weight, scale, description,
         is_active AS isActive, created_at AS createdAt, updated_at AS updatedAt
  FROM criteria
`;

const toApiCriterion = (row) => row ? { ...row, weight: Number(row.weight), isActive: Boolean(row.isActive) } : null;

function weightUnits(value) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0 || value > 1) {
    throw new HttpError(422, 'Setiap bobot harus berupa angka lebih dari 0 dan maksimal 1.');
  }
  const units = Math.round(value * 10000);
  if (Math.abs(value - units / 10000) > 1e-8 || units < 1 || units > 10000) {
    throw new HttpError(422, 'Bobot hanya mendukung maksimal empat angka desimal.');
  }
  return units;
}

function validateWeightSet(expectedIds, weights, expectedTotal = 10000) {
  if (!Array.isArray(weights) || weights.length !== expectedIds.length) {
    throw new HttpError(422, 'Bobot harus memuat setiap kriteria aktif tepat satu kali.');
  }
  const expected = new Set(expectedIds);
  const seen = new Set();
  let total = 0;
  const normalized = weights.map(({ criterionId, weight }) => {
    if (!expected.has(criterionId) || seen.has(criterionId)) {
      throw new HttpError(422, 'Daftar bobot mengandung kriteria tidak dikenal atau duplikat.');
    }
    seen.add(criterionId);
    const units = weightUnits(weight);
    total += units;
    return { criterionId, value: (units / 10000).toFixed(4) };
  });
  if (total !== expectedTotal) throw new HttpError(422, 'Total bobot kriteria aktif harus tepat 1.0000 (100%).');
  return normalized;
}

async function lockActiveCriteria(connection) {
  const [rows] = await connection.execute('SELECT id FROM criteria WHERE is_active = TRUE ORDER BY id FOR UPDATE');
  return rows.map((row) => row.id);
}

async function writeWeightRows(connection, normalizedWeights) {
  for (const { criterionId, value } of normalizedWeights) {
    await connection.execute('UPDATE criteria SET weight = ? WHERE id = ?', [value, criterionId]);
  }
}

export async function listCriteria() {
  const [rows] = await execute(`${criteriaSelect} WHERE is_active = TRUE ORDER BY code ASC, id ASC`);
  return rows.map(toApiCriterion);
}

export async function getCriterionById(id) {
  const [rows] = await execute(`${criteriaSelect} WHERE id = ? LIMIT 1`, [id]);
  return toApiCriterion(rows[0]);
}

export async function setAllCriterionWeights(weights) {
  await withTransaction(async (connection) => {
    const ids = await lockActiveCriteria(connection);
    if (!ids.length) throw new HttpError(422, 'Belum ada kriteria aktif.');
    const normalized = validateWeightSet(ids, weights);
    await writeWeightRows(connection, normalized);
  });
  return listCriteria();
}

export async function createCriterion(data) {
  const id = randomUUID();
  const newUnits = weightUnits(data.weight);
  await withTransaction(async (connection) => {
    const existingIds = await lockActiveCriteria(connection);
    const normalizedExisting = validateWeightSet(existingIds, data.weights, 10000 - newUnits);

    await connection.execute(
      `INSERT INTO criteria (id, code, name, attribute, weight, scale, description, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, TRUE)`,
      [id, data.code, data.name, data.attribute, (newUnits / 10000).toFixed(4), data.scale, data.description],
    );
    await writeWeightRows(connection, normalizedExisting);
    const [cuts] = await connection.execute('SELECT id FROM beef_cuts WHERE is_active = TRUE');
    for (const cut of cuts) await connection.execute(
      'INSERT INTO decision_matrices (id, beef_cut_id, criterion_id, score) VALUES (?, ?, ?, 3.00)',
      [randomUUID(), cut.id, id],
    );
  });
  return getCriterionById(id);
}

export async function updateCriterion(id, data) {
  if (data.weights) {
    await withTransaction(async (connection) => {
      const ids = await lockActiveCriteria(connection);
      if (!ids.includes(id)) throw new HttpError(404, 'Kriteria tidak ditemukan.');
      const normalized = validateWeightSet(ids, data.weights);
      const requested = normalized.find((entry) => entry.criterionId === id);
      if (requested.value !== (weightUnits(data.weight) / 10000).toFixed(4)) {
        throw new HttpError(422, 'Bobot kriteria tidak cocok dengan daftar bobot lengkap.');
      }
      await connection.execute(
        'UPDATE criteria SET code = ?, name = ?, attribute = ?, scale = ?, description = ? WHERE id = ? AND is_active = TRUE',
        [data.code, data.name, data.attribute, data.scale, data.description, id],
      );
      await writeWeightRows(connection, normalized);
    });
  } else {
    await execute(
      'UPDATE criteria SET code = ?, name = ?, attribute = ?, scale = ?, description = ? WHERE id = ? AND is_active = TRUE',
      [data.code, data.name, data.attribute, data.scale, data.description, id],
    );
  }
  const item = await getCriterionById(id);
  if (!item || !item.isActive) return null;
  return item;
}

export async function deleteCriterion(id, weights) {
  const deleted = await withTransaction(async (connection) => {
    const activeIds = await lockActiveCriteria(connection);
    if (!activeIds.includes(id)) return false;
    const remainingIds = activeIds.filter((criterionId) => criterionId !== id);
    if (!remainingIds.length) throw new HttpError(422, 'Kriteria aktif terakhir tidak dapat dihapus.');
    const normalized = validateWeightSet(remainingIds, weights);
    await writeWeightRows(connection, normalized);
    await connection.execute('DELETE FROM criteria WHERE id = ?', [id]);
    return true;
  });
  return deleted;
}
