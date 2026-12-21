const escapeHtml = (value) => String(value ?? '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;');

const formatScore = (value) => {
  if (value === null || value === undefined || value === '') return '-';
  const score = Number(value);
  return Number.isFinite(score) ? score.toFixed(4).replace('.', ',') : '-';
};

const formatDate = (value) => {
  const date = value instanceof Date ? value : new Date(value);
  if (!Number.isFinite(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
    timeStyle: 'short',
    timeZone: 'Asia/Jakarta',
  }).format(date) + ' WIB';
};

const renderCriteriaTable = (criteria) => `
  <table>
    <thead><tr><th>Kode</th><th>Kriteria</th><th>Atribut</th><th>Bobot</th><th>Skala</th></tr></thead>
    <tbody>${criteria.map((criterion) => `<tr>
      <td>${escapeHtml(criterion.code)}</td><td>${escapeHtml(criterion.name)}</td>
      <td>${escapeHtml(criterion.attribute)}</td><td>${formatScore(criterion.weight * 100)}%</td>
      <td>${escapeHtml(criterion.scale || '1–5')}</td>
    </tr>`).join('')}</tbody>
  </table>`;

const renderRankingTable = (rankings) => `
  <table>
    <thead><tr><th>Peringkat</th><th>Kode</th><th>Potongan daging</th><th>Nilai preferensi</th><th>Alasan berbasis kriteria</th></tr></thead>
    <tbody>${rankings.map((item) => `<tr>
      <td>${escapeHtml(item.rank)}</td><td>${escapeHtml(item.code)}</td><td>${escapeHtml(item.name)}</td>
      <td class="score">${escapeHtml(item.score || formatScore(item.preferenceScore))}</td>
      <td>${escapeHtml(item.reason)}</td>
    </tr>`).join('')}</tbody>
  </table>`;

const renderMatrixTable = (title, alternatives, criteria, matrix, formatter) => {
  if (!matrix || typeof matrix !== 'object') return '';
  return `<h3>${escapeHtml(title)}</h3><table class="matrix">
    <thead><tr><th>Alternatif</th>${criteria.map((criterion) => `<th>${escapeHtml(criterion.code)}</th>`).join('')}</tr></thead>
    <tbody>${alternatives.map((alternative) => `<tr>
      <th>${escapeHtml(alternative.code)} — ${escapeHtml(alternative.name)}</th>
      ${criteria.map((criterion) => `<td>${escapeHtml(formatter(matrix[alternative.id]?.[criterion.id]))}</td>`).join('')}
    </tr>`).join('')}</tbody>
  </table>`;
};

export function renderPrintReport(history) {
  const snapshot = history.snapshot;
  if (!snapshot || !snapshot.recipe || !Array.isArray(snapshot.criteria) || !snapshot.criteria.length || !Array.isArray(snapshot.rankings) || !snapshot.rankings.length || !Array.isArray(snapshot.alternatives) || !snapshot.alternatives.length) {
    throw new TypeError('Snapshot laporan tidak lengkap.');
  }

  const winner = snapshot.rankings[0];
  const reportId = `RPT-SAW-${history.id}`;
  const criteriaTable = renderCriteriaTable(snapshot.criteria);
  const rankingTable = renderRankingTable(snapshot.rankings);
  const rawMatrix = renderMatrixTable('Matriks keputusan (X)', snapshot.alternatives, snapshot.criteria, snapshot.decisionMatrix, (value) => value ?? '-');
  const normalizedMatrix = renderMatrixTable('Matriks normalisasi (R)', snapshot.alternatives, snapshot.criteria, snapshot.normalizedMatrix, formatScore);
  const weightedMatrix = renderMatrixTable('Matriks terbobot (W × R)', snapshot.alternatives, snapshot.criteria, snapshot.weightedMatrix, formatScore);

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <title>${escapeHtml(reportId)} — Laporan SAW</title>
  <style>
    :root { color-scheme: light; font-family: Arial, Helvetica, sans-serif; color: #171717; }
    body { margin: 0 auto; max-width: 1100px; padding: 32px; line-height: 1.45; }
    header { text-align: center; border-bottom: 3px double #222; padding-bottom: 18px; margin-bottom: 24px; }
    h1 { margin: 0 0 6px; font-size: 22px; letter-spacing: .04em; }
    h2 { margin: 26px 0 10px; font-size: 16px; }
    h3 { margin: 18px 0 8px; font-size: 13px; }
    p { margin: 5px 0; }
    .meta, .winner { border: 1px solid #bbb; padding: 14px; margin: 14px 0; }
    .winner { border-left: 5px solid #b4232f; background: #fff8f8; }
    .winner strong { color: #991b1b; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 18px; font-size: 11px; }
    th, td { border: 1px solid #999; padding: 6px 7px; text-align: left; vertical-align: top; overflow-wrap: anywhere; }
    thead th { background: #f0f0f0; }
    .score { text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .note { font-size: 10px; color: #444; margin-top: 22px; border-top: 1px solid #bbb; padding-top: 10px; }
    @page { size: A4 landscape; margin: 14mm; }
    @media print { body { max-width: none; padding: 0; } h2, h3 { break-after: avoid; } table { break-inside: auto; } tr { break-inside: avoid; } }
    @media screen { body { box-shadow: 0 2px 18px #0002; } }
  </style>
</head>
<body>
  <header>
    <h1>LAPORAN REKOMENDASI POTONGAN DAGING SAPI</h1>
    <div>Metode Simple Additive Weighting (SAW)</div>
  </header>
  <section class="meta">
    <p><strong>Nomor laporan:</strong> ${escapeHtml(reportId)}</p>
    <p><strong>Waktu perhitungan:</strong> ${escapeHtml(formatDate(snapshot.computedAt || history.createdAt))}</p>
    <p><strong>Jenis masakan:</strong> ${escapeHtml(snapshot.recipe.name)}</p>
    <p><strong>Metode memasak:</strong> ${escapeHtml(snapshot.recipe.cookingMethod)}</p>
    <p><strong>Petunjuk potongan:</strong> ${escapeHtml(snapshot.recipe.recommendedCutHint)}</p>
  </section>
  <section class="winner">
    <strong>Rekomendasi utama:</strong> ${escapeHtml(winner?.name || history.topCutName)}
    (${escapeHtml(winner?.code || history.topCutCode)}) — nilai preferensi ${escapeHtml(winner?.score || formatScore(winner?.preferenceScore ?? history.sawScore))}
    <p>${escapeHtml(winner?.reason || 'Alasan tidak tersedia pada snapshot.')}</p>
  </section>
  <h2>Kriteria dan bobot saat perhitungan</h2>
  ${criteriaTable}
  <h2>Hasil perankingan</h2>
  ${rankingTable}
  <h2>Rincian perhitungan</h2>
  ${rawMatrix}${normalizedMatrix}${weightedMatrix}
  <p class="note">Laporan ini merekam hasil model SAW berdasarkan snapshot data saat perhitungan. Rekomendasi merupakan hasil model penilaian, bukan jaminan hasil masakan. Nilai tampilan dibulatkan hingga empat desimal; snapshot menyimpan presisi komputasi.</p>
</body>
</html>`;
}
