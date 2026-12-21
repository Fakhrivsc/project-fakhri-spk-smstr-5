import { execute } from '../db/pool.js';

const selectColumns = `
  SELECT id, name, description, cooking_method AS cookingMethod,
         recommended_cut_hint AS recommendedCutHint, icon_type AS iconType,
         created_at AS createdAt, updated_at AS updatedAt
  FROM recipes
`;

export async function listRecipes({ search, page, limit }) {
  const where = search ? 'WHERE name LIKE ? OR description LIKE ?' : '';
  const searchValues = search ? [`%${search}%`, `%${search}%`] : [];
  const offset = (page - 1) * limit;
  const [[rows], [countRows]] = await Promise.all([
    execute(`${selectColumns} ${where} ORDER BY name ASC, id ASC LIMIT ? OFFSET ?`, [...searchValues, limit, offset]),
    execute(`SELECT COUNT(*) AS total FROM recipes ${where}`, searchValues),
  ]);
  return { items: rows, total: Number(countRows[0].total) };
}

export async function getRecipeById(id) {
  const [rows] = await execute(`${selectColumns} WHERE id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

export async function createRecipe({ id, name, description, cookingMethod, recommendedCutHint, iconType = 'utensils' }) {
  await execute(
    `INSERT INTO recipes (id, name, description, cooking_method, recommended_cut_hint, icon_type)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [id, name, description, cookingMethod, recommendedCutHint, iconType],
  );
  return getRecipeById(id);
}

export async function updateRecipe(id, data) {
  const columnByField = {
    name: 'name', description: 'description', cookingMethod: 'cooking_method',
    recommendedCutHint: 'recommended_cut_hint', iconType: 'icon_type',
  };
  const fields = Object.keys(data).filter((field) => columnByField[field]);
  const assignments = fields.map((field) => `\`${columnByField[field]}\` = ?`);
  const values = fields.map((field) => data[field]);
  if (assignments.length) await execute(`UPDATE recipes SET ${assignments.join(', ')} WHERE id = ?`, [...values, id]);
  return getRecipeById(id);
}

export async function deleteRecipe(id) {
  const [result] = await execute('DELETE FROM recipes WHERE id = ?', [id]);
  return result.affectedRows > 0;
}
