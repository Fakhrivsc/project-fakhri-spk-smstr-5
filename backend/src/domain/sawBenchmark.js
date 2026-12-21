// Acuan independen dipertahankan dari perhitungan manual di src/utils/sawEngine.test.mjs.
// Dataset ini berlabel DEMO; bukan data penelitian aktual.
export const INDEPENDENT_BENCHMARK = Object.freeze({
  description: 'Dataset Acuan Manual Independen SPK Daging Sapi SAW (DEMO)',
  alternatives: [
    { id: 'cut-1', code: 'A1', name: 'Has Dalam (Tenderloin)' },
    { id: 'cut-2', code: 'A2', name: 'Has Luar (Sirloin)' },
    { id: 'cut-3', code: 'A3', name: 'Sandung Lamur (Brisket)' },
    { id: 'cut-4', code: 'A4', name: 'Sengkel (Shank)' },
    { id: 'cut-5', code: 'A5', name: 'Paha Belakang (Round)' },
  ],
  criteria: [
    { id: 'crit-1', code: 'C1', name: 'Keempukan', attribute: 'Benefit', weight: 0.3 },
    { id: 'crit-2', code: 'C2', name: 'Lemak', attribute: 'Cost', weight: 0.2 },
    { id: 'crit-3', code: 'C3', name: 'Ketahanan Rebusan', attribute: 'Benefit', weight: 0.25 },
    { id: 'crit-4', code: 'C4', name: 'Daya Serap Bumbu', attribute: 'Benefit', weight: 0.25 },
  ],
  matrix: {
    'cut-1': { 'crit-1': 5, 'crit-2': 2, 'crit-3': 2, 'crit-4': 4 },
    'cut-2': { 'crit-1': 4, 'crit-2': 3, 'crit-3': 3, 'crit-4': 4 },
    'cut-3': { 'crit-1': 2, 'crit-2': 5, 'crit-3': 4, 'crit-4': 5 },
    'cut-4': { 'crit-1': 2, 'crit-2': 2, 'crit-3': 5, 'crit-4': 4 },
    'cut-5': { 'crit-1': 3, 'crit-2': 1, 'crit-3': 5, 'crit-4': 3 },
  },
  expectedRankings: [
    { code: 'A5', rank: 1, score: 0.78 },
    { code: 'A1', rank: 2, score: 0.7 },
    { code: 'A4', rank: 3, score: 0.67 },
    { code: 'A2', rank: 4, score: 0.6566666666666666 },
    { code: 'A3', rank: 5, score: 0.61 },
  ],
});
