import { Router } from 'express';
import { asyncHandler } from '../lib/asyncHandler.js';
import { HttpError } from '../lib/httpError.js';
import { createAuthenticateAdmin } from '../middleware/authenticateAdmin.js';
import { validateRequest, validators } from '../middleware/validateRequest.js';
import { getHistoryById } from '../repositories/historyRepository.js';
import { renderPrintReport } from '../services/reportRenderer.js';

export function createReportsRouter(config) {
  const router = Router();
  const authenticateAdmin = createAuthenticateAdmin(config);

  router.get('/:id/print', authenticateAdmin, validateRequest({ params: { id: validators.uuid() } }), asyncHandler(async (req, res) => {
    const history = await getHistoryById(req.params.id);
    if (!history) throw new HttpError(404, 'Riwayat laporan tidak ditemukan.');

    let html;
    try {
      html = renderPrintReport(history);
    } catch {
      throw new HttpError(422, 'Snapshot riwayat tidak dapat digunakan untuk membentuk laporan.');
    }

    res.set({
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Disposition': `inline; filename="laporan-saw-${history.id}.html"`,
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
      'X-Content-Type-Options': 'nosniff',
    });
    res.status(200).send(html);
  }));

  return router;
}
