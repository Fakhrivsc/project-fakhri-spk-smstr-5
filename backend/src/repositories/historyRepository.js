import { execute } from '../db/pool.js';

const summaryColumns = `
  SELECT id, user_id AS userId, recipe_id AS recipeId, recipe_name AS recipeName,
         cooking_method AS cookingMethod, top_cut_code AS topCutCode, top_cut_name AS topCutName,
         saw_score AS sawScore, created_at AS createdAt
  FROM recommendation_histories
`;

function parseSnapshot(value) {
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function toApiHistory(row, includeSnapshot = false) {
  if (!row) return null;
  return {
    ...row,
    sawScore: Number(row.sawScore),
    ...(includeSnapshot ? { snapshot: parseSnapshot(row.snapshot) } : {}),
  };
}

export async function insertHistory(connection, { id, calculation, snapshot }) {
  const winner = calculation.alternatives[0];
  await connection.execute(
    `INSERT INTO recommendation_histories
       (id, user_id, recipe_id, recipe_name, cooking_method, top_cut_code, top_cut_name, saw_score, snapshot_data)
     VALUES (?, NULL, ?, ?, ?, ?, ?, ?, CAST(? AS JSON))`,
    [
      id,
      calculation.recipe.id,
      calculation.recipe.name,
      calculation.recipe.cookingMethod,
      winner.code,
      winner.name,
      winner.preferenceScore.toFixed(4),
      JSON.stringify(snapshot),
    ],
  );
  const [rows] = await connection.execute(
    `SELECT id, user_id AS userId, recipe_id AS recipeId, recipe_name AS recipeName,
            cooking_method AS cookingMethod, top_cut_code AS topCutCode, top_cut_name AS topCutName,
            saw_score AS sawScore, created_at AS createdAt, snapshot_data AS snapshot
     FROM recommendation_histories WHERE id = ? LIMIT 1`,
    [id],
  );
  return toApiHistory(rows[0], true);
}

export async function listHistory({ page, limit, search, recipeId, from, to }) {
  const conditions = ['user_id IS NULL'];
  const values = [];
  if (search) {
    conditions.push('(recipe_name LIKE ? OR cooking_method LIKE ? OR top_cut_code LIKE ? OR top_cut_name LIKE ?)');
    const term = `%${search}%`;
    values.push(term, term, term, term);
  }
  if (recipeId) {
    conditions.push('recipe_id = ?');
    values.push(recipeId);
  }
  if (from) {
    conditions.push('created_at >= ?');
    values.push(`${from} 00:00:00`);
  }
  if (to) {
    conditions.push('created_at < DATE_ADD(?, INTERVAL 1 DAY)');
    values.push(`${to} 00:00:00`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const offset = (page - 1) * limit;
  const [[rows], [countRows]] = await Promise.all([
    execute(`${summaryColumns} ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`, [...values, limit, offset]),
    execute(`SELECT COUNT(*) AS total FROM recommendation_histories ${where}`, values),
  ]);
  return { items: rows.map((row) => toApiHistory(row)), total: Number(countRows[0].total) };
}

export async function getHistoryById(id) {
  const [rows] = await execute(
    `SELECT id, user_id AS userId, recipe_id AS recipeId, recipe_name AS recipeName,
            cooking_method AS cookingMethod, top_cut_code AS topCutCode, top_cut_name AS topCutName,
            saw_score AS sawScore, created_at AS createdAt, snapshot_data AS snapshot
     FROM recommendation_histories WHERE id = ? LIMIT 1`,
    [id],
  );
  return toApiHistory(rows[0], true);
}

export async function getPublicHistoryById(id) {
  const [rows] = await execute(
    `SELECT id, user_id AS userId, recipe_id AS recipeId, recipe_name AS recipeName,
            cooking_method AS cookingMethod, top_cut_code AS topCutCode, top_cut_name AS topCutName,
            saw_score AS sawScore, created_at AS createdAt, snapshot_data AS snapshot
     FROM recommendation_histories WHERE id = ? AND user_id IS NULL LIMIT 1`,
    [id],
  );
  return toApiHistory(rows[0], true);
}

export async function deleteHistoryById(id) {
  const [result] = await execute('DELETE FROM recommendation_histories WHERE id = ?', [id]);
  return result.affectedRows > 0;
}

export async function deleteAllHistory() {
  const [result] = await execute('DELETE FROM recommendation_histories');
  return result.affectedRows;
}
