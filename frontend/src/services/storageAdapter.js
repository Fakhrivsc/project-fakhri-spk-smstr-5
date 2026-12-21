/**
 * storageAdapter.js
 * Modul adapter penyimpanan data terisolasi untuk SPK Daging Sapi SAW.
 * Mengelola master dataset berlabel DEMO menggunakan localStorage
 * dengan kemampuan reset ke nilai awal default.
 * Kompatibel untuk migrasi backend di masa mendatang.
 */

const STORAGE_KEYS = {
  BEEF_CUTS: 'beefchoice_demo_cuts_v1',
  RECIPES: 'beefchoice_demo_recipes_v1',
  CRITERIA: 'beefchoice_demo_criteria_v1',
  MATRIX: 'beefchoice_demo_matrix_v1',
  AUTH: 'beefchoice_demo_auth_v1',
  HISTORY: 'beefchoice_demo_history_v1',
};

// Initial DEMO dataset sesuai PRD.md Bagian 4.2 & 4.3
export const INITIAL_BEEF_CUTS_DEMO = [
  {
    id: 'cut-1',
    code: 'A1',
    name: 'Has Dalam (Tenderloin)',
    texture: 'Sangat Empuk',
    fatLevel: 'Rendah (3 - 5%)',
    characteristics: 'Serat halus, paling lunak, minim lemak, mudah matang dan cepat kering jika dimasak terlalu lama.',
    bestUses: 'Steak, tumisan cepat, sate premium',
    isDemo: true,
  },
  {
    id: 'cut-2',
    code: 'A2',
    name: 'Has Luar (Sirloin)',
    texture: 'Empuk & Gurih',
    fatLevel: 'Sedang (8 - 12%)',
    characteristics: 'Memiliki lapisan lemak di pinggir yang meleleh saat dipanggang, aroma gurih khas daging sapi.',
    bestUses: 'Steak panggang, sate, tumisan daging',
    isDemo: true,
  },
  {
    id: 'cut-3',
    code: 'A3',
    name: 'Sandung Lamur (Brisket)',
    texture: 'Berlemak & Kenyal Gurih',
    fatLevel: 'Tinggi (18 - 25%)',
    characteristics: 'Kaya kolagen dan lapisan lemak berlipat, sangat lezat untuk masakan berkuah setelah dimasak perlahan.',
    bestUses: 'Rawon, sop buntut/daging, soto, semur',
    isDemo: true,
  },
  {
    id: 'cut-4',
    code: 'A4',
    name: 'Sengkel (Shank)',
    texture: 'Kenyal & Penuh Urat',
    fatLevel: 'Rendah - Sedang (urat tinggi)',
    characteristics: 'Banyak otot dan urat kolagen, menghasilkan kaldu kental dan tekstur empuk legit bila dimasak lama (*slow cook*).',
    bestUses: 'Rendang, semur, sup urat, empal',
    isDemo: true,
  },
  {
    id: 'cut-5',
    code: 'A5',
    name: 'Paha Belakang (Round/Gandik)',
    texture: 'Padat & Serat Panjang',
    fatLevel: 'Sangat Rendah (2 - 4%)',
    characteristics: 'Daging padat tidak mudah hancur, serat memanjang, tahan pengadukan lama dalam bumbu rempah pekat.',
    bestUses: 'Rendang tradisional, empal gentong, dendeng balado',
    isDemo: true,
  },
];

export const INITIAL_RECIPES_DEMO = [
  {
    id: 'recipe-1',
    name: 'Rendang Daging',
    description: 'Masakan khas Minang yang dimasak perlahan dengan santan dan rempah berjam-jam hingga minyak terserap sempurna.',
    cookingMethod: 'Slow Cooking / Ungkep Lama (3-5 jam)',
    recommendedCutHint: 'Daging padat berserat kuat yang tidak mudah hancur (misal: Paha Belakang / Sengkel)',
    iconType: 'pot',
    isDemo: true,
  },
  {
    id: 'recipe-2',
    name: 'Steak Sapi Panggang',
    description: 'Potongan daging panggang dengan tingkat kematangan medium-rare hingga well-done dengan saus pelengkap.',
    cookingMethod: 'Grilling / Pan-Sear Cepat (5-10 menit)',
    recommendedCutHint: 'Potongan sangat empuk dan juicy (misal: Has Dalam / Has Luar)',
    iconType: 'flame',
    isDemo: true,
  },
  {
    id: 'recipe-3',
    name: 'Sate Daging Sapi',
    description: 'Daging ditusuk dan dibakar di atas bara arang dengan olesan bumbu kacang atau kecap rempah.',
    cookingMethod: 'Charcoal Grilling (10-15 menit)',
    recommendedCutHint: 'Empuk dengan sedikit lemak agar tidak kering saat dibakar (misal: Has Luar / Has Dalam)',
    iconType: 'utensils',
    isDemo: true,
  },
  {
    id: 'recipe-4',
    name: 'Sop Daging Berkuah',
    description: 'Sup kaldu bening dengan sayuran wortel, kentang, daun bawang dan kaldu gurih berempah pala.',
    cookingMethod: 'Boiling / Rebus Kaldu (1-2 jam)',
    recommendedCutHint: 'Potongan gurih berlemak atau berurat penghasil kaldu mantap (misal: Sandung Lamur / Sengkel)',
    iconType: 'soup',
    isDemo: true,
  },
  {
    id: 'recipe-5',
    name: 'Semur Daging Manis Gurih',
    description: 'Olahan daging kecap berkuah cokelat pekat dengan rempah pala, cengkih, dan bawang goreng harum.',
    cookingMethod: 'Simmering / Rebus Perlahan (1.5 jam)',
    recommendedCutHint: 'Daging yang mampu menyerap bumbu manis gurih dengan lembut (misal: Sengkel / Sandung Lamur)',
    iconType: 'pot',
    isDemo: true,
  },
  {
    id: 'recipe-6',
    name: 'Tumis Daging Cepat (Stir-fry)',
    description: 'Daging diiris tipis lalu ditumis cepat dengan api besar bersama paprika, bawang bombay, dan lada hitam.',
    cookingMethod: 'High Heat Stir-frying (5-7 menit)',
    recommendedCutHint: 'Potongan lunak serat halus yang matang seketika (misal: Has Dalam / Has Luar)',
    iconType: 'flame',
    isDemo: true,
  },
];

// Initial Kriteria & Bobot DEMO sesuai PRD 4.4 & 5
export const INITIAL_CRITERIA_DEMO = [
  {
    id: 'crit-1',
    code: 'C1',
    name: 'Tingkat Keempukan (Tenderness)',
    attribute: 'Benefit',
    weight: 0.30, // 30%
    scale: '1 - 5 (1: Sangat Liat/Keras, 5: Sangat Empuk/Lunak)',
    description: 'Kelembutan serat daging saat dikunyah; semakin empuk semakin disukai untuk olahan cepat atau steak.',
    isDemo: true,
  },
  {
    id: 'crit-2',
    code: 'C2',
    name: 'Kandungan Lemak (Fat Content)',
    attribute: 'Cost',
    weight: 0.20, // 20%
    scale: '1 - 5 (1: Minim Lemak, 5: Sangat Berlemak)',
    description: 'Proporsi marbling/lapisan lemak; bertipe Cost pada masakan di mana lemak berlebih dihindari.',
    isDemo: true,
  },
  {
    id: 'crit-3',
    code: 'C3',
    name: 'Ketahanan Rebusan / Pemanasan Lama',
    attribute: 'Benefit',
    weight: 0.25, // 25%
    scale: '1 - 5 (1: Cepat Hancur, 5: Sangat Tahan Ungkep Lama)',
    description: 'Ketahanan jaringan otot agar tidak hancur saat dimasak lama dalam kuah/bumbu rempah kental.',
    isDemo: true,
  },
  {
    id: 'crit-4',
    code: 'C4',
    name: 'Daya Serap Bumbu (Flavor Absorption)',
    attribute: 'Benefit',
    weight: 0.25, // 25%
    scale: '1 - 5 (1: Sukar Menyerap, 5: Sangat Meresap)',
    description: 'Kemampuan serat dan jaringan ikat mengikat bumbu rempah ke dalam inti daging.',
    isDemo: true,
  },
];

// Matriks Keputusan Awal (X) DEMO: Alternatif vs Kriteria (Skala 1 - 5)
export const INITIAL_MATRIX_DEMO = {
  'cut-1': { 'crit-1': 5, 'crit-2': 2, 'crit-3': 2, 'crit-4': 4 }, // A1 Has Dalam
  'cut-2': { 'crit-1': 4, 'crit-2': 3, 'crit-3': 3, 'crit-4': 4 }, // A2 Has Luar
  'cut-3': { 'crit-1': 2, 'crit-2': 5, 'crit-3': 4, 'crit-4': 5 }, // A3 Sandung Lamur
  'cut-4': { 'crit-1': 2, 'crit-2': 2, 'crit-3': 5, 'crit-4': 4 }, // A4 Sengkel
  'cut-5': { 'crit-1': 3, 'crit-2': 1, 'crit-3': 5, 'crit-4': 3 }, // A5 Paha Belakang
};

export const INITIAL_HISTORY_DEMO = [
  {
    id: 'hist-1',
    date: '12 Okt 2026, 14:30 WIB',
    recipeId: 'recipe-1',
    recipeName: 'Rendang Daging',
    cookingMethod: 'Slow Cooking (3-5 jam)',
    topCutName: 'Paha Belakang (Round)',
    topCutCode: 'A5',
    sawScore: '0,7800',
    criteriaCount: 4,
    alternativeCount: 5,
    isDemo: true,
    snapshot: {
      recipe: { name: 'Rendang Daging', cookingMethod: 'Slow Cooking (3-5 jam)', hint: 'Daging padat berserat kuat tidak mudah hancur' },
      criteria: [
        { code: 'C1', name: 'Tingkat Keempukan', attribute: 'Benefit', weight: 0.30 },
        { code: 'C2', name: 'Kandungan Lemak', attribute: 'Cost', weight: 0.20 },
        { code: 'C3', name: 'Ketahanan Rebusan Lama', attribute: 'Benefit', weight: 0.25 },
        { code: 'C4', name: 'Daya Serap Bumbu', attribute: 'Benefit', weight: 0.25 },
      ],
      rankings: [
        { rank: 1, code: 'A5', name: 'Paha Belakang (Round)', score: '0,7800', reason: 'Alternatif terbaik karena memiliki keunggulan tertinggi pada Ketahanan Rebusan Lama dan proporsi lemak cost optimal.' },
        { rank: 2, code: 'A1', name: 'Has Dalam (Tenderloin)', score: '0,7000', reason: 'Peringkat 2 dengan keunggulan keempukan tertinggi, namun kurang tahan pengadukan lama.' },
        { rank: 3, code: 'A4', name: 'Sengkel (Shank)', score: '0,6700', reason: 'Peringkat 3 dengan ketahanan rebusan tinggi namun keempukan awal rendah.' },
        { rank: 4, code: 'A2', name: 'Has Luar (Sirloin)', score: '0,6567', reason: 'Peringkat 4 dengan skor seimbang.' },
        { rank: 5, code: 'A3', name: 'Sandung Lamur (Brisket)', score: '0,6100', reason: 'Peringkat 5 karena kandungan lemak tinggi bertipe cost.' },
      ]
    }
  },
  {
    id: 'hist-2',
    date: '11 Okt 2026, 10:15 WIB',
    recipeId: 'recipe-2',
    recipeName: 'Steak Sapi Panggang',
    cookingMethod: 'Grilling / Pan-Sear (5-10 menit)',
    topCutName: 'Has Dalam (Tenderloin)',
    topCutCode: 'A1',
    sawScore: '0,7850',
    criteriaCount: 4,
    alternativeCount: 5,
    isDemo: true,
    snapshot: {
      recipe: { name: 'Steak Sapi Panggang', cookingMethod: 'Grilling / Pan-Sear (5-10 menit)', hint: 'Sangat empuk dan lunak serat halus' },
      criteria: [
        { code: 'C1', name: 'Tingkat Keempukan', attribute: 'Benefit', weight: 0.45 },
        { code: 'C2', name: 'Kandungan Lemak', attribute: 'Cost', weight: 0.15 },
        { code: 'C3', name: 'Ketahanan Rebusan Lama', attribute: 'Benefit', weight: 0.15 },
        { code: 'C4', name: 'Daya Serap Bumbu', attribute: 'Benefit', weight: 0.25 },
      ],
      rankings: [
        { rank: 1, code: 'A1', name: 'Has Dalam (Tenderloin)', score: '0,7850', reason: 'Alternatif terbaik untuk steak karena keempukan maksimal (nilai normalisasi 1,00) mendominasi bobot 45%.' },
        { rank: 2, code: 'A5', name: 'Paha Belakang (Round)', score: '0,7200', reason: 'Peringkat 2 dengan skor preferensi 0,7200.' },
        { rank: 3, code: 'A2', name: 'Has Luar (Sirloin)', score: '0,6850', reason: 'Peringkat 3 dengan rasa gurih lemak tepi.' },
        { rank: 4, code: 'A4', name: 'Sengkel (Shank)', score: '0,6100', reason: 'Peringkat 4 karena tekstur liat kurang cocok untuk steak.' },
        { rank: 5, code: 'A3', name: 'Sandung Lamur (Brisket)', score: '0,5800', reason: 'Peringkat 5 karena terlalu berlemak untuk steak cepat.' },
      ]
    }
  },
  {
    id: 'hist-3',
    date: '10 Okt 2026, 18:40 WIB',
    recipeId: 'recipe-4',
    recipeName: 'Sop Daging Berkuah',
    cookingMethod: 'Boiling / Rebus Kaldu (1-2 jam)',
    topCutName: 'Sandung Lamur (Brisket)',
    topCutCode: 'A3',
    sawScore: '0,7450',
    criteriaCount: 4,
    alternativeCount: 5,
    isDemo: true,
    snapshot: {
      recipe: { name: 'Sop Daging Berkuah', cookingMethod: 'Boiling / Rebus Kaldu (1-2 jam)', hint: 'Berlemak gurih dan berkaldu mantap' },
      criteria: [
        { code: 'C1', name: 'Tingkat Keempukan', attribute: 'Benefit', weight: 0.20 },
        { code: 'C2', name: 'Kandungan Lemak', attribute: 'Cost', weight: 0.20 },
        { code: 'C3', name: 'Ketahanan Rebusan Lama', attribute: 'Benefit', weight: 0.30 },
        { code: 'C4', name: 'Daya Serap Bumbu', attribute: 'Benefit', weight: 0.30 },
      ],
      rankings: [
        { rank: 1, code: 'A3', name: 'Sandung Lamur (Brisket)', score: '0,7450', reason: 'Alternatif terbaik untuk sop kaldu karena kaya kolagen dan lemak yang meleleh menjadi kuah gurih beraroma.' },
        { rank: 2, code: 'A4', name: 'Sengkel (Shank)', score: '0,7100', reason: 'Peringkat 2 dengan urat kenyal dan kaldu pekat.' },
        { rank: 3, code: 'A5', name: 'Paha Belakang (Round)', score: '0,6900', reason: 'Peringkat 3 daging padat tanpa lemak berlebih.' },
        { rank: 4, code: 'A2', name: 'Has Luar (Sirloin)', score: '0,6200', reason: 'Peringkat 4 cocok untuk sop tumis.' },
        { rank: 5, code: 'A1', name: 'Has Dalam (Tenderloin)', score: '0,5900', reason: 'Peringkat 5 cepat hancur jika direbus lama dalam sop.' },
      ]
    }
  },
];

// Helper functions for LocalStorage
const loadFromStorage = (key, fallback) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    console.warn(`Gagal membaca ${key} dari localStorage, menggunakan fallback data DEMO`, e);
    return fallback;
  }
};

const saveToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Gagal menyimpan ${key} ke localStorage`, e);
  }
};

// Data Layer Service API
const localAdapter = {
  // === BEEF CUTS CRUD ===
  getBeefCuts: () => {
    return loadFromStorage(STORAGE_KEYS.BEEF_CUTS, INITIAL_BEEF_CUTS_DEMO);
  },

  addBeefCut: (cutData) => {
    const cuts = localAdapter.getBeefCuts();
    const newCut = {
      ...cutData,
      id: `cut-${Date.now()}`,
      isDemo: true,
    };
    const updated = [...cuts, newCut];
    saveToStorage(STORAGE_KEYS.BEEF_CUTS, updated);

    // Otomatis beri nilai default di matriks jika belum ada
    const matrix = localAdapter.getDecisionMatrix();
    const criteria = localAdapter.getCriteria();
    const defaultRow = {};
    criteria.forEach((c) => {
      defaultRow[c.id] = 3; // Nilai default tengah (3)
    });
    matrix[newCut.id] = defaultRow;
    saveToStorage(STORAGE_KEYS.MATRIX, matrix);

    return newCut;
  },

  updateBeefCut: (id, updatedData) => {
    const cuts = localAdapter.getBeefCuts();
    const index = cuts.findIndex((c) => c.id === id);
    if (index === -1) return null;
    cuts[index] = { ...cuts[index], ...updatedData };
    saveToStorage(STORAGE_KEYS.BEEF_CUTS, cuts);
    return cuts[index];
  },

  deleteBeefCut: (id) => {
    const cuts = localAdapter.getBeefCuts();
    const updated = cuts.filter((c) => c.id !== id);
    saveToStorage(STORAGE_KEYS.BEEF_CUTS, updated);

    // Hapus dari matriks
    const matrix = localAdapter.getDecisionMatrix();
    delete matrix[id];
    saveToStorage(STORAGE_KEYS.MATRIX, matrix);

    return true;
  },

  // === RECIPES CRUD ===
  getRecipes: () => {
    return loadFromStorage(STORAGE_KEYS.RECIPES, INITIAL_RECIPES_DEMO);
  },

  addRecipe: (recipeData) => {
    const recipes = localAdapter.getRecipes();
    const newRecipe = {
      ...recipeData,
      id: `recipe-${Date.now()}`,
      isDemo: true,
    };
    const updated = [...recipes, newRecipe];
    saveToStorage(STORAGE_KEYS.RECIPES, updated);
    return newRecipe;
  },

  updateRecipe: (id, updatedData) => {
    const recipes = localAdapter.getRecipes();
    const index = recipes.findIndex((r) => r.id === id);
    if (index === -1) return null;
    recipes[index] = { ...recipes[index], ...updatedData };
    saveToStorage(STORAGE_KEYS.RECIPES, recipes);
    return recipes[index];
  },

  deleteRecipe: (id) => {
    const recipes = localAdapter.getRecipes();
    const updated = recipes.filter((r) => r.id !== id);
    saveToStorage(STORAGE_KEYS.RECIPES, updated);
    return true;
  },

  // === CRITERIA & WEIGHTS CRUD ===
  getCriteria: () => {
    return loadFromStorage(STORAGE_KEYS.CRITERIA, INITIAL_CRITERIA_DEMO);
  },

  addCriteria: (criterionData) => {
    const criteria = localAdapter.getCriteria();
    const newCrit = {
      ...criterionData,
      id: `crit-${Date.now()}`,
      isDemo: true,
    };
    const updated = [...criteria, newCrit];
    saveToStorage(STORAGE_KEYS.CRITERIA, updated);

    // Inisialisasi sel kriteria baru di matriks alternatif
    const matrix = localAdapter.getDecisionMatrix();
    Object.keys(matrix).forEach((cutId) => {
      if (!matrix[cutId]) matrix[cutId] = {};
      matrix[cutId][newCrit.id] = 3;
    });
    saveToStorage(STORAGE_KEYS.MATRIX, matrix);

    return newCrit;
  },

  updateCriteria: (id, updatedData) => {
    const criteria = localAdapter.getCriteria();
    const index = criteria.findIndex((c) => c.id === id);
    if (index === -1) return null;
    criteria[index] = { ...criteria[index], ...updatedData };
    saveToStorage(STORAGE_KEYS.CRITERIA, criteria);
    return criteria[index];
  },

  deleteCriteria: (id) => {
    const criteria = localAdapter.getCriteria();
    const updated = criteria.filter((c) => c.id !== id);
    saveToStorage(STORAGE_KEYS.CRITERIA, updated);

    // Bersihkan dari matriks
    const matrix = localAdapter.getDecisionMatrix();
    Object.keys(matrix).forEach((cutId) => {
      if (matrix[cutId]) {
        delete matrix[cutId][id];
      }
    });
    saveToStorage(STORAGE_KEYS.MATRIX, matrix);

    return true;
  },

  saveAllWeights: (weightMap) => {
    const criteria = localAdapter.getCriteria();
    // Validasi total bobot (toleransi desimal 0.0001)
    let total = 0;
    Object.values(weightMap).forEach((w) => {
      total += parseFloat(w) || 0;
    });

    const isTotalValid = Math.abs(total - 1.0) < 0.0001 || Math.abs(total - 100) < 0.01;
    if (!isTotalValid) {
      return { success: false, total, message: `Total bobot harus tepat 100% atau 1,00. Total saat ini: ${(total * 100).toFixed(1)}%` };
    }

    const updated = criteria.map((c) => {
      const val = parseFloat(weightMap[c.id]) || c.weight;
      return {
        ...c,
        weight: val > 1 ? val / 100 : val, // Normalisasi ke pecahan 0.00 - 1.00
      };
    });

    saveToStorage(STORAGE_KEYS.CRITERIA, updated);
    return { success: true, total: 1.0, updated };
  },

  // === DECISION MATRIX (X) ===
  getDecisionMatrix: () => {
    return loadFromStorage(STORAGE_KEYS.MATRIX, INITIAL_MATRIX_DEMO);
  },

  updateMatrixCell: (cutId, critId, value) => {
    const matrix = localAdapter.getDecisionMatrix();
    if (!matrix[cutId]) matrix[cutId] = {};
    matrix[cutId][critId] = parseFloat(value) || 0;
    saveToStorage(STORAGE_KEYS.MATRIX, matrix);
    return matrix;
  },

  saveFullMatrix: (newMatrix) => {
    saveToStorage(STORAGE_KEYS.MATRIX, newMatrix);
    return newMatrix;
  },

  // === HISTORY ===
  getHistory: () => {
    return loadFromStorage(STORAGE_KEYS.HISTORY, INITIAL_HISTORY_DEMO);
  },

  getHistoryItem: (id) => {
    const history = localAdapter.getHistory();
    return history.find((h) => h.id === id) || null;
  },

  addHistory: (record) => {
    const history = localAdapter.getHistory();
    const newRecord = {
      ...record,
      id: record.id || `hist-${Date.now()}`,
      date: record.date || new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) + ' WIB',
      isDemo: true,
    };
    const updated = [newRecord, ...history];
    saveToStorage(STORAGE_KEYS.HISTORY, updated);
    return newRecord;
  },

  deleteHistoryItem: (id) => {
    const history = localAdapter.getHistory();
    const updated = history.filter((h) => h.id !== id);
    saveToStorage(STORAGE_KEYS.HISTORY, updated);
    return true;
  },

  clearAllHistory: () => {
    saveToStorage(STORAGE_KEYS.HISTORY, []);
    return true;
  },

  // === DASHBOARD STATS ===
  getDashboardStats: () => {
    const cuts = localAdapter.getBeefCuts();
    const recipes = localAdapter.getRecipes();
    const criteria = localAdapter.getCriteria();
    const history = localAdapter.getHistory();
    return {
      totalCuts: cuts.length,
      totalRecipes: recipes.length,
      totalCriteria: criteria.length,
      totalHistory: history.length,
    };
  },

  // === AUTHENTICATION DEMO ===
  getAuth: () => {
    return loadFromStorage(STORAGE_KEYS.AUTH, {
      isAuthenticated: false,
      user: null,
    });
  },

  login: (username, password) => {
    if (username.trim() === 'admin' && password === 'admin123') {
      const authState = {
        isAuthenticated: true,
        user: {
          username: 'admin',
          name: 'Administrator SPK',
          role: 'Admin',
        },
      };
      saveToStorage(STORAGE_KEYS.AUTH, authState);
      return { success: true, user: authState.user };
    }
    return { success: false, message: 'Username atau kata sandi tidak valid. Gunakan admin / admin123 untuk akun DEMO.' };
  },

  logout: () => {
    const authState = { isAuthenticated: false, user: null };
    saveToStorage(STORAGE_KEYS.AUTH, authState);
    return true;
  },

  // Reset entire store back to official initial DEMO state
  resetAllDemoData: () => {
    saveToStorage(STORAGE_KEYS.BEEF_CUTS, INITIAL_BEEF_CUTS_DEMO);
    saveToStorage(STORAGE_KEYS.RECIPES, INITIAL_RECIPES_DEMO);
    saveToStorage(STORAGE_KEYS.CRITERIA, INITIAL_CRITERIA_DEMO);
    saveToStorage(STORAGE_KEYS.MATRIX, INITIAL_MATRIX_DEMO);
    saveToStorage(STORAGE_KEYS.HISTORY, INITIAL_HISTORY_DEMO);
    return true;
  },
};

// Remote mode is opt-in: when configured, the API is authoritative and failures
// are surfaced to the UI instead of silently switching to browser storage.
const API_BASE = (import.meta.env?.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const remote = Boolean(API_BASE);
const cache = { cuts: [], recipes: [], criteria: [], matrix: {}, history: [], auth: { isAuthenticated: false, user: null } };
function redistributeWeights(criteria, targetUnits, selectedId = null) {
  const entries = criteria.filter((criterion) => criterion.id !== selectedId);
  const total = entries.reduce((sum, criterion) => sum + Number(criterion.weight), 0);
  let assigned = 0;
  return entries.map((criterion, index) => {
    const units = index === entries.length - 1 ? targetUnits - assigned : Math.round(targetUnits * Number(criterion.weight) / total);
    assigned += units;
    return { criterionId: criterion.id, weight: units / 10000 };
  });
}

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });
  if (response.status === 204) return null;
  const result = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(result.message || `Request gagal (${response.status}).`); error.status = response.status; throw error; }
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
  isDemo: false,
});

export const storageAdapter = {
  isRemote: () => remote,
  initialize: async () => {
    if (!remote) { document.body.dataset.dataMode = 'demo'; return; }
    document.body.dataset.dataMode = 'remote';
    const [cuts, recipes, criteria, matrixRows, history, auth] = await Promise.all([
      pages('/cuts?active=true'), pages('/recipes'), request('/criteria').then((d) => d.items || []),
      pages('/matrix'), pages('/history'), request('/auth/me').catch((e) => e.status === 401 ? null : Promise.reject(e)),
    ]);
    cache.cuts = cuts;
    cache.recipes = recipes;
    cache.criteria = criteria;
    cache.matrix = {};
    matrixRows.forEach(({ beefCutId, criterionId, score }) => { (cache.matrix[beefCutId] ||= {})[criterionId] = Number(score); });
    cache.history = history.map(historyRow);
    cache.auth = auth?.user ? { isAuthenticated: true, user: { ...auth.user, name: auth.user.fullName, role: 'Admin' } } : { isAuthenticated: false, user: null };
  },
  getBeefCuts: () => remote ? cache.cuts : localAdapter.getBeefCuts(),
  getRecipes: () => remote ? cache.recipes : localAdapter.getRecipes(),
  getCriteria: () => remote ? cache.criteria : localAdapter.getCriteria(),
  getDecisionMatrix: () => remote ? cache.matrix : localAdapter.getDecisionMatrix(),
  getHistory: () => remote ? cache.history : localAdapter.getHistory(),
  getHistoryItem: (id) => remote ? cache.history.find((item) => item.id === id) || null : localAdapter.getHistoryItem(id),
  getHistoryItemAsync: async (id) => remote ? historyRow((await request(`/history/${id}`)).item) : localAdapter.getHistoryItem(id),
  getAuth: () => remote ? cache.auth : localAdapter.getAuth(),
  getDashboardStats: () => remote ? ({ totalCuts: cache.cuts.length, totalRecipes: cache.recipes.length, totalCriteria: cache.criteria.length, totalHistory: cache.history.length }) : localAdapter.getDashboardStats(),
  calculateRecommendation: async (recipeId) => ({ success: true, ...(await request('/saw/calculate', { method: 'POST', body: { recipeId } })) }),
  addBeefCut: async (data) => { if (!remote) return localAdapter.addBeefCut(data); const item = (await request('/cuts', { method: 'POST', body: data })).item; cache.cuts.push(item); (cache.matrix[item.id] ||= {}); cache.criteria.forEach((c) => { cache.matrix[item.id][c.id] = 3; }); return item; },
  updateBeefCut: async (id, data) => { if (!remote) return localAdapter.updateBeefCut(id, data); const old = cache.cuts.find((x) => x.id === id); const fields = ['code', 'name', 'texture', 'fatLevel', 'characteristics', 'bestUses', 'isActive']; const body = Object.fromEntries(fields.map((key) => [key, data[key] ?? old[key]])); const item = (await request(`/cuts/${id}`, { method: 'PUT', body })).item; cache.cuts = cache.cuts.map((x) => x.id === id ? item : x); return item; },
  deleteBeefCut: async (id) => { if (!remote) return localAdapter.deleteBeefCut(id); await request(`/cuts/${id}`, { method: 'DELETE' }); cache.cuts = cache.cuts.filter((x) => x.id !== id); delete cache.matrix[id]; return true; },
  addRecipe: async (data) => { if (!remote) return localAdapter.addRecipe(data); const item = (await request('/recipes', { method: 'POST', body: data })).item; cache.recipes.push(item); return item; },
  updateRecipe: async (id, data) => { if (!remote) return localAdapter.updateRecipe(id, data); const old = cache.recipes.find((x) => x.id === id); const fields = ['name', 'description', 'cookingMethod', 'recommendedCutHint', 'iconType']; const body = Object.fromEntries(fields.map((key) => [key, data[key] ?? old[key]])); const item = (await request(`/recipes/${id}`, { method: 'PUT', body })).item; cache.recipes = cache.recipes.map((x) => x.id === id ? item : x); return item; },
  deleteRecipe: async (id) => { if (!remote) return localAdapter.deleteRecipe(id); await request(`/recipes/${id}`, { method: 'DELETE' }); cache.recipes = cache.recipes.filter((x) => x.id !== id); return true; },
  saveAllWeights: async (map) => { if (!remote) return localAdapter.saveAllWeights(map); const weights = cache.criteria.map((c) => ({ criterionId: c.id, weight: Number(map[c.id]) > 1 ? Number(map[c.id]) / 100 : Number(map[c.id]) })); const data = await request('/criteria/weights', { method: 'PUT', body: { weights } }); cache.criteria = data.items; return { success: true, total: 1, updated: cache.criteria }; },
  saveFullMatrix: async (matrix) => { if (!remote) return localAdapter.saveFullMatrix(matrix); const scores = cache.cuts.flatMap((cut) => cache.criteria.map((criterion) => ({ beefCutId: cut.id, criterionId: criterion.id, score: Number(matrix[cut.id]?.[criterion.id]) }))); await request('/matrix', { method: 'PUT', body: { scores } }); cache.matrix = matrix; return matrix; },
  updateMatrixCell: (cutId, criterionId, value) => { const updated = { ...storageAdapter.getDecisionMatrix(), [cutId]: { ...(storageAdapter.getDecisionMatrix()[cutId] || {}), [criterionId]: Number(value) } }; return storageAdapter.saveFullMatrix(updated); },
  addCriteria: async (data) => { if (!remote) return localAdapter.addCriteria(data); const weight = Number(data.weight); const newUnits = Math.round(weight * 10000); if (newUnits < 1 || newUnits >= 10000) throw new Error('Bobot kriteria baru harus lebih dari 0% dan kurang dari 100%.'); const weights = redistributeWeights(cache.criteria, 10000 - newUnits); const item = (await request('/criteria', { method: 'POST', body: { ...data, weight: newUnits / 10000, weights } })).item; cache.criteria = [...cache.criteria.map((c) => ({ ...c, weight: weights.find((w) => w.criterionId === c.id).weight })), item]; cache.cuts.forEach((cut) => { (cache.matrix[cut.id] ||= {})[item.id] = 3; }); return item; },
  updateCriteria: async (id, data) => { if (!remote) return localAdapter.updateCriteria(id, data); const current = cache.criteria.find((x) => x.id === id); const weightUnits = Math.round(Number(data.weight) * 10000); if (!current || weightUnits < 1 || weightUnits > 9999) throw new Error('Bobot kriteria harus lebih dari 0% dan kurang dari 100%.'); const weight = weightUnits / 10000; const weights = [{ criterionId: id, weight }, ...redistributeWeights(cache.criteria, 10000 - weightUnits, id)]; const body = { code: data.code, name: data.name, attribute: data.attribute, scale: data.scale, description: data.description, weight, weights }; const item = (await request(`/criteria/${id}`, { method: 'PUT', body })).item; cache.criteria = cache.criteria.map((x) => x.id === id ? item : { ...x, weight: weights.find((w) => w.criterionId === x.id).weight }); return item; },
  deleteCriteria: async (id) => { if (!remote) return localAdapter.deleteCriteria(id); const remaining = cache.criteria.filter((x) => x.id !== id); if (remaining.length < 1) throw new Error('Kriteria aktif terakhir tidak dapat dihapus.'); const weights = redistributeWeights(remaining, 10000); await request(`/criteria/${id}`, { method: 'DELETE', body: { weights } }); cache.criteria = remaining.map((c) => ({ ...c, weight: weights.find((w) => w.criterionId === c.id).weight })); Object.values(cache.matrix).forEach((row) => delete row[id]); return true; },
  addHistory: async (record) => {
    if (!remote) return localAdapter.addHistory(record);
    const saved = historyRow((await request('/history', { method: 'POST', body: { recipeId: record.recipeId } })).item);
    cache.history = [saved, ...cache.history]; return saved;
  },
  deleteHistoryItem: async (id) => { if (!remote) return localAdapter.deleteHistoryItem(id); await request(`/history/${id}`, { method: 'DELETE' }); cache.history = cache.history.filter((h) => h.id !== id); return true; },
  clearAllHistory: async () => { if (!remote) return localAdapter.clearAllHistory(); await request('/history', { method: 'DELETE' }); cache.history = []; return true; },
  login: async (username, password) => {
    if (!remote) return localAdapter.login(username, password);
    const { user } = await request('/auth/login', { method: 'POST', body: { username, password } });
    cache.auth = { isAuthenticated: true, user: { ...user, name: user.fullName, role: 'Admin' } };
    return { success: true, user: cache.auth.user };
  },
  logout: async () => { if (!remote) return localAdapter.logout(); await request('/auth/logout', { method: 'POST' }); cache.auth = { isAuthenticated: false, user: null }; return true; },
  resetAllDemoData: () => { if (remote) throw new Error('Reset data hanya tersedia dalam mode DEMO.'); return localAdapter.resetAllDemoData(); },
  getPrintableReportUrl: (id) => `${API_BASE}/reports/${id}/print`,
};
