const WEIGHT_SCALE = 10000;
const SCORE_SCALE = 100;
const TIE_EPSILON = 1e-9;

const toFiniteNumber = (value) => {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
};

const idIsValid = (record) => record && typeof record.id === 'string' && record.id.trim().length > 0;

function weightToUnits(weight) {
  const value = toFiniteNumber(weight);
  if (value === null || value <= 0 || value > 1) return null;
  const units = Math.round(value * WEIGHT_SCALE);
  return Math.abs(value - units / WEIGHT_SCALE) <= 1e-8 ? units : null;
}

export function formatLocalDecimal(value, decimals = 4) {
  if (!Number.isFinite(value)) return '-';
  return value.toFixed(decimals).replace('.', ',');
}

export function validateSawInput(alternatives, criteria, matrix) {
  const errors = [];
  if (!Array.isArray(alternatives) || alternatives.length === 0) errors.push('Daftar alternatif potongan daging tidak boleh kosong.');
  if (!Array.isArray(criteria) || criteria.length === 0) errors.push('Daftar kriteria penilaian tidak boleh kosong.');
  if (!matrix || typeof matrix !== 'object' || Array.isArray(matrix)) errors.push('Matriks keputusan (X) tidak valid.');
  if (errors.length) return { isValid: false, errors };

  const alternativeIds = new Set();
  const alternativeCodes = new Set();
  for (const alternative of alternatives) {
    if (!idIsValid(alternative) || typeof alternative.code !== 'string' || !alternative.code.trim() || typeof alternative.name !== 'string' || !alternative.name.trim()) {
      errors.push('Setiap alternatif harus memiliki id, kode, dan nama yang valid.');
      continue;
    }
    if (alternativeIds.has(alternative.id) || alternativeCodes.has(alternative.code)) errors.push(`Alternatif duplikat terdeteksi: ${alternative.code}.`);
    alternativeIds.add(alternative.id);
    alternativeCodes.add(alternative.code);
  }

  const criterionIds = new Set();
  let totalWeightUnits = 0;
  for (const criterion of criteria) {
    if (!idIsValid(criterion) || typeof criterion.code !== 'string' || !criterion.code.trim() || typeof criterion.name !== 'string' || !criterion.name.trim()) {
      errors.push('Setiap kriteria harus memiliki id, kode, dan nama yang valid.');
      continue;
    }
    if (criterionIds.has(criterion.id)) errors.push(`ID kriteria duplikat terdeteksi: ${criterion.id}.`);
    criterionIds.add(criterion.id);
    if (!['Benefit', 'Cost'].includes(criterion.attribute)) errors.push(`Atribut kriteria ${criterion.code} harus Benefit atau Cost.`);
    const units = weightToUnits(criterion.weight);
    if (units === null) errors.push(`Bobot kriteria ${criterion.code} harus lebih dari 0, maksimal 1, dan memiliki presisi hingga empat desimal.`);
    else totalWeightUnits += units;
  }
  if (totalWeightUnits !== WEIGHT_SCALE) errors.push('Total bobot kriteria aktif harus tepat 1.0000 (100%).');

  for (const alternative of alternatives) {
    if (!idIsValid(alternative)) continue;
    const row = matrix[alternative.id];
    if (!row || typeof row !== 'object' || Array.isArray(row)) {
      errors.push(`Data penilaian untuk alternatif "${alternative.name}" (${alternative.code}) tidak ditemukan dalam matriks.`);
      continue;
    }
    for (const criterion of criteria) {
      const value = row[criterion.id];
      const score = toFiniteNumber(value);
      if (score === null) {
        errors.push(`Nilai untuk alternatif "${alternative.name}" pada kriteria ${criterion.code} belum diisi atau bukan angka valid.`);
      } else if (criterion.attribute === 'Cost' && score === 0) {
        errors.push(`Kriteria Cost (${criterion.code}) pada "${alternative.name}" tidak boleh nol karena memicu pembagian dengan nol.`);
      } else if (score < 1 || score > 5) {
        errors.push(`Nilai untuk alternatif "${alternative.name}" pada kriteria ${criterion.code} harus berada pada skala 1 sampai 5.`);
      } else if (Math.abs(score * SCORE_SCALE - Math.round(score * SCORE_SCALE)) > 1e-8) {
        errors.push(`Nilai untuk alternatif "${alternative.name}" pada kriteria ${criterion.code} hanya mendukung maksimal dua angka desimal.`);
      }
    }
  }

  return { isValid: errors.length === 0, errors };
}

export function calculateSAW(alternatives, criteria, matrix) {
  const validation = validateSawInput(alternatives, criteria, matrix);
  if (!validation.isValid) {
    return {
      success: false,
      errors: validation.errors,
      rawMatrix: matrix,
      normalizedMatrix: {},
      weightedMatrix: {},
      rankings: [],
    };
  }

  const weightedCriteria = criteria.map((criterion) => ({
    ...criterion,
    normalizedWeight: weightToUnits(criterion.weight) / WEIGHT_SCALE,
  }));
  const extrema = {};
  for (const criterion of weightedCriteria) {
    const values = alternatives.map((alternative) => Number(matrix[alternative.id][criterion.id]));
    const max = Math.max(...values);
    const min = Math.min(...values);
    extrema[criterion.id] = { max, min, isIdentical: max === min };
  }

  const normalizedMatrix = {};
  const weightedMatrix = {};
  for (const alternative of alternatives) {
    normalizedMatrix[alternative.id] = {};
    weightedMatrix[alternative.id] = {};
    for (const criterion of weightedCriteria) {
      const score = Number(matrix[alternative.id][criterion.id]);
      const range = extrema[criterion.id];
      const normalized = range.isIdentical
        ? 1
        : criterion.attribute === 'Benefit'
          ? score / range.max
          : range.min / score;
      normalizedMatrix[alternative.id][criterion.id] = normalized;
      weightedMatrix[alternative.id][criterion.id] = criterion.normalizedWeight * normalized;
    }
  }

  const results = alternatives.map((alternative) => {
    const contributions = weightedCriteria.map((criterion) => ({
      critId: criterion.id,
      critCode: criterion.code,
      critName: criterion.name,
      attribute: criterion.attribute,
      weight: criterion.normalizedWeight,
      rawValue: Number(matrix[alternative.id][criterion.id]),
      normalizedValue: normalizedMatrix[alternative.id][criterion.id],
      weightedValue: weightedMatrix[alternative.id][criterion.id],
    })).sort((a, b) => {
      const difference = b.weightedValue - a.weightedValue;
      return Math.abs(difference) > TIE_EPSILON ? difference : a.critCode.localeCompare(b.critCode);
    });
    const preferenceScore = contributions.reduce((sum, contribution) => sum + contribution.weightedValue, 0);
    return { alternative, preferenceScore, displayScore: formatLocalDecimal(preferenceScore, 4), contributions };
  });

  results.sort((a, b) => {
    const scoreDifference = b.preferenceScore - a.preferenceScore;
    if (Math.abs(scoreDifference) > TIE_EPSILON) return scoreDifference;
    const contributionDifference = (b.contributions[0]?.weightedValue || 0) - (a.contributions[0]?.weightedValue || 0);
    if (Math.abs(contributionDifference) > TIE_EPSILON) return contributionDifference;
    return a.alternative.code.localeCompare(b.alternative.code);
  });

  const rankings = results.map((result, index) => {
    const rank = index + 1;
    const strongest = result.contributions[0];
    const weakest = result.contributions[result.contributions.length - 1];
    const nextStrongest = result.contributions[1];
    const reason = rank === 1
      ? nextStrongest
        ? `Alternatif terbaik karena unggul pada ${strongest.critName} (nilai ${strongest.rawValue}, normalisasi ${formatLocalDecimal(strongest.normalizedValue, 4)}) dan didukung ${nextStrongest.critName}; nilai preferensi ${result.displayScore}.`
        : `Alternatif terbaik dengan nilai ${strongest.critName} ${strongest.rawValue} dan nilai preferensi ${result.displayScore}.`
      : `Peringkat ${rank} dengan nilai preferensi ${result.displayScore}; kontribusi tertinggi dari ${strongest.critName} dan terendah dari ${weakest.critName}.`;
    return { rank, ...result, reason };
  });

  return {
    success: true,
    extrema,
    criteria: weightedCriteria,
    rawMatrix: matrix,
    normalizedMatrix,
    weightedMatrix,
    rankings,
  };
}

export { TIE_EPSILON };
