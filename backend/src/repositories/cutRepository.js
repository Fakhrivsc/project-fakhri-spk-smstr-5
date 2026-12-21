import { execute, withTransaction } from '../db/pool.js';
import { randomUUID } from 'node:crypto';

const selectColumns = `
  SELECT id, code, name, texture, fat_level AS fatLevel,
         characteristics, best_uses AS bestUses, is_active AS isActive,
         created_at AS createdAt, updated_at AS updatedAt
  FROM beef_cuts
`;

const toApiCut = (row) => row ? { ...row, isActive: Boolean(row.isActive) } : null;

export async function listBeefCuts({ active, search, page, limit }) {
  const conditions = [];
  const values = [];
  if (active !== undefined) {
    conditions.push('is_active = ?');
    values.push(active ? 1 : 0);
  }
  if (search) {
    conditions.push('(name LIKE ? OR code LIKE ?)');
    values.push(`%${search}%`, `%${search}%`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;
  const [[rows], [countRows]] = await Promise.all([
    execute(`${selectColumns} ${where} ORDER BY name ASC, id ASC LIMIT ? OFFSET ?`, [...values, limit, offset]),
    execute(`SELECT COUNT(*) AS total FROM beef_cuts ${where}`, values),
  ]);
  return { items: rows.map(toApiCut), total: Number(countRows[0].total) };
}

export async function getBeefCutById(id) {
  const [rows] = await execute(`${selectColumns} WHERE id = ? LIMIT 1`, [id]);
  return toApiCut(rows[0]);
}

export async function createBeefCut({ id, code, name, texture, fatLevel, characteristics, bestUses, isActive = true }) {
  await withTransaction(async (connection) => {
    await connection.execute(
      `INSERT INTO beef_cuts (id, code, name, texture, fat_level, characteristics, best_uses, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, code, name, texture, fatLevel, characteristics, bestUses, isActive ? 1 : 0],
    );
    if (isActive) {
      const [criteria] = await connection.execute('SELECT id FROM criteria WHERE is_active = TRUE');
      for (const criterion of criteria) await connection.execute(
        'INSERT INTO decision_matrices (id, beef_cut_id, criterion_id, score) VALUES (?, ?, ?, 3.00)',
        [randomUUID(), id, criterion.id],
      );
    }
  });
  return getBeefCutById(id);
}

export async function updateBeefCut(id, data) {
  const columnByField = {
    code: 'code', name: 'name', texture: 'texture', fatLevel: 'fat_level',
    characteristics: 'characteristics', bestUses: 'best_uses', isActive: 'is_active',
  };
  const fields = Object.keys(data).filter((field) => columnByField[field]);
  const assignments = fields.map((field) => `\`${columnByField[field]}\` = ?`);
  const values = fields.map((field) => field === 'isActive' ? (data[field] ? 1 : 0) : data[field]);
  if (assignments.length) await execute(`UPDATE beef_cuts SET ${assignments.join(', ')} WHERE id = ?`, [...values, id]);
  return getBeefCutById(id);
}

export async function deleteBeefCut(id) {
  const [result] = await execute('DELETE FROM beef_cuts WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
