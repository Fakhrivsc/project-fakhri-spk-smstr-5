const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const cache = { cuts: [], recipes: [], criteria: [], matrix: {}, history: [], auth: { isAuthenticated: false, user: null } };

function requireApiBase() {
  if (!API_BASE) throw new Error('API backend belum dikonfigurasi. Isi VITE_API_BASE_URL sebelum menjalankan aplikasi.');
}

function redistributeWeights(criteria, targetUnits, selectedId = null) {
  const entries = criteria.filter((criterion) => criterion.id !== selectedId);
  if (!entries.length) return [];
  const total = entries.reduce((sum, criterion) => sum + Number(criterion.weight), 0);
  let assigned = 0;
  return entries.map((criterion, index) => {
    const units = index === entries.length - 1
      ? targetUnits - assigned
      : Math.round(targetUnits * Number(criterion.weight) / total);
    assigned += units;
    return { criterionId: criterion.id, weight: units / 10000 };
  });
}

async function request(path, options = {}) {
  requireApiBase();
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(result.message || `Request gagal (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return result.data;
}

async function pages(path) {
  const items = [];
  let page = 1;
  let totalPages = 1;
  do {
    const data = await request(`${path}${path.includes('?') ? '&' : '?'}page=${page}&limit=100`);
    items.push(...(data.items || []));
    totalPages = data.pagination?.totalPages || 1;
    page += 1;
  } while (page <= totalPages);
  return items;
}

const historyRow = (row) => ({
  ...row,
  date: row.createdAt ? new Date(row.createdAt).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + ' WIB' : '',
  recipeName: row.recipeName || row.recipe?.name,
  cookingMethod: row.cookingMethod || row.recipe?.cookingMethod,
  topCutName: row.topCutName || row.topAlternative?.name,
  topCutCode: row.topCutCode || row.topAlternative?.code,
  sawScore: row.sawScore || row.topAlternative?.displayScore,
});

export const storageAdapter = {
  isRemote: () => true,
  initialize: async () => {
    requireApiBase();
    const [cuts, recipes, criteria, matrixRows, history, auth] = await Promise.all([
      pages('/cuts?active=true'), pages('/recipes'), request('/criteria').then((data) => data.items || []),
      pages('/matrix'), pages('/history'), request('/auth/me').catch((error) => error.status === 401 ? null : Promise.reject(error)),
    ]);
    cache.cuts = cuts;
    cache.recipes = recipes;
    cache.criteria = criteria;
    cache.matrix = {};
    matrixRows.forEach(({ beefCutId, criterionId, score }) => { (cache.matrix[beefCutId] ||= {})[criterionId] = Number(score); });
    cache.history = history.map(historyRow);
    cache.auth = auth?.user
      ? { isAuthenticated: true, user: { ...auth.user, name: auth.user.fullName, role: 'Admin' } }
      : { isAuthenticated: false, user: null };
  },
  getBeefCuts: () => cache.cuts,
  getRecipes: () => cache.recipes,
  getCriteria: () => cache.criteria,
  getDecisionMatrix: () => cache.matrix,
  getHistory: () => cache.history,
  getHistoryItem: (id) => cache.history.find((item) => item.id === id) || null,
  getHistoryItemAsync: async (id) => historyRow((await request(`/history/${id}`)).item),
  getAuth: () => cache.auth,
  getDashboardStats: () => ({ totalCuts: cache.cuts.length, totalRecipes: cache.recipes.length, totalCriteria: cache.criteria.length, totalHistory: cache.history.length }),
  calculateRecommendation: async (recipeId) => ({ success: true, ...(await request('/saw/calculate', { method: 'POST', body: { recipeId } })) }),
  addBeefCut: async (data) => {
    const item = (await request('/cuts', { method: 'POST', body: data })).item;
    cache.cuts.push(item);
    cache.matrix[item.id] = {};
    return item;
  },
  updateBeefCut: async (id, data) => {
    const old = cache.cuts.find((item) => item.id === id);
    if (!old) throw new Error('Data bagian daging tidak ditemukan.');
    const fields = ['code', 'name', 'texture', 'fatLevel', 'characteristics', 'bestUses', 'isActive'];
    const body = Object.fromEntries(fields.map((key) => [key, data[key] ?? old[key]]));
    const item = (await request(`/cuts/${id}`, { method: 'PUT', body })).item;
    cache.cuts = cache.cuts.map((entry) => entry.id === id ? item : entry);
    return item;
  },
  deleteBeefCut: async (id) => {
    await request(`/cuts/${id}`, { method: 'DELETE' });
    cache.cuts = cache.cuts.filter((item) => item.id !== id);
    delete cache.matrix[id];
    return true;
  },
  addRecipe: async (data) => {
    const item = (await request('/recipes', { method: 'POST', body: data })).item;
    cache.recipes.push(item);
    return item;
  },
  updateRecipe: async (id, data) => {
    const old = cache.recipes.find((item) => item.id === id);
    if (!old) throw new Error('Data masakan tidak ditemukan.');
    const fields = ['name', 'description', 'cookingMethod', 'recommendedCutHint', 'iconType'];
    const body = Object.fromEntries(fields.map((key) => [key, data[key] ?? old[key]]));
    const item = (await request(`/recipes/${id}`, { method: 'PUT', body })).item;
    cache.recipes = cache.recipes.map((entry) => entry.id === id ? item : entry);
    return item;
  },
  deleteRecipe: async (id) => {
    await request(`/recipes/${id}`, { method: 'DELETE' });
    cache.recipes = cache.recipes.filter((item) => item.id !== id);
    return true;
  },
  saveAllWeights: async (map) => {
    const weights = cache.criteria.map((criterion) => ({ criterionId: criterion.id, weight: Number(map[criterion.id]) > 1 ? Number(map[criterion.id]) / 100 : Number(map[criterion.id]) }));
    const data = await request('/criteria/weights', { method: 'PUT', body: { weights } });
    cache.criteria = data.items;
    return { success: true, total: 1, updated: cache.criteria };
  },
  saveFullMatrix: async (matrix) => {
    const scores = cache.cuts.flatMap((cut) => cache.criteria.map((criterion) => ({ beefCutId: cut.id, criterionId: criterion.id, score: Number(matrix[cut.id]?.[criterion.id]) })));
    await request('/matrix', { method: 'PUT', body: { scores } });
    cache.matrix = matrix;
    return matrix;
  },
  updateMatrixCell: (cutId, criterionId, value) => {
    const current = storageAdapter.getDecisionMatrix();
    const updated = { ...current, [cutId]: { ...(current[cutId] || {}), [criterionId]: Number(value) } };
    return storageAdapter.saveFullMatrix(updated);
  },
  addCriteria: async (data) => {
    const weight = Number(data.weight);
    const newUnits = Math.round(weight * 10000);
    if (newUnits < 1 || newUnits > 10000 || (cache.criteria.length > 0 && newUnits >= 10000)) {
      throw new Error(cache.criteria.length === 0
        ? 'Bobot kriteria pertama harus tepat 100%.'
        : 'Bobot kriteria baru harus lebih dari 0% dan kurang dari 100%.');
    }
    const weights = redistributeWeights(cache.criteria, 10000 - newUnits);
    const item = (await request('/criteria', { method: 'POST', body: { ...data, weight: newUnits / 10000, weights } })).item;
    cache.criteria = [...cache.criteria.map((criterion) => ({ ...criterion, weight: weights.find((entry) => entry.criterionId === criterion.id).weight })), item];
    cache.cuts.forEach((cut) => { (cache.matrix[cut.id] ||= {}); });
    return item;
  },
  updateCriteria: async (id, data) => {
    const current = cache.criteria.find((item) => item.id === id);
    const weightUnits = Math.round(Number(data.weight) * 10000);
    if (!current || weightUnits < 1 || weightUnits > 9999) throw new Error('Bobot kriteria harus lebih dari 0% dan kurang dari 100%.');
    const weight = weightUnits / 10000;
    const weights = [{ criterionId: id, weight }, ...redistributeWeights(cache.criteria, 10000 - weightUnits, id)];
    const body = { code: data.code, name: data.name, attribute: data.attribute, scale: data.scale, description: data.description, weight, weights };
    const item = (await request(`/criteria/${id}`, { method: 'PUT', body })).item;
    cache.criteria = cache.criteria.map((criterion) => criterion.id === id ? item : { ...criterion, weight: weights.find((entry) => entry.criterionId === criterion.id).weight });
    return item;
  },
  deleteCriteria: async (id) => {
    const remaining = cache.criteria.filter((criterion) => criterion.id !== id);
    if (remaining.length < 1) throw new Error('Kriteria aktif terakhir tidak dapat dihapus.');
    const weights = redistributeWeights(remaining, 10000);
    await request(`/criteria/${id}`, { method: 'DELETE', body: { weights } });
    cache.criteria = remaining.map((criterion) => ({ ...criterion, weight: weights.find((entry) => entry.criterionId === criterion.id).weight }));
    Object.values(cache.matrix).forEach((row) => delete row[id]);
    return true;
  },
  addHistory: async (record) => {
    const saved = historyRow((await request('/history', { method: 'POST', body: { recipeId: record.recipeId } })).item);
    cache.history = [saved, ...cache.history];
    return saved;
  },
  deleteHistoryItem: async (id) => {
    await request(`/history/${id}`, { method: 'DELETE' });
    cache.history = cache.history.filter((item) => item.id !== id);
    return true;
  },
  clearAllHistory: async () => {
    await request('/history', { method: 'DELETE' });
    cache.history = [];
    return true;
  },
  login: async (username, password) => {
    const { user } = await request('/auth/login', { method: 'POST', body: { username, password } });
    cache.auth = { isAuthenticated: true, user: { ...user, name: user.fullName, role: 'Admin' } };
    return { success: true, user: cache.auth.user };
  },
  logout: async () => {
    await request('/auth/logout', { method: 'POST' });
    cache.auth = { isAuthenticated: false, user: null };
    return true;
  },
  getPrintableReportUrl: (id) => `${API_BASE}/reports/${id}/print`,
};
