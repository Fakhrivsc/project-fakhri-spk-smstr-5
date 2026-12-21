import { logger } from '../lib/logger.js';

export function notFoundHandler(_req, res) {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan.',
    errors: [],
  });
}

export function errorHandler(error, _req, res, _next) {
  const status = ['ER_DUP_ENTRY', 'ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(error.code) ? 409
    : Number.isInteger(error.status) && error.status >= 400 && error.status < 500 ? error.status : 500;

  if (status >= 500) {
    logger.error('Permintaan gagal diproses.', { errorName: error.name || 'Error' });
  }

  const message = ['ER_DUP_ENTRY', 'ER_NO_REFERENCED_ROW_2', 'ER_ROW_IS_REFERENCED_2'].includes(error.code)
    ? 'Data berbenturan dengan constraint yang berlaku.'
    : status === 400
    ? 'Format request tidak valid.'
    : status >= 500
      ? 'Terjadi kesalahan pada server.'
      : error.message || 'Permintaan tidak dapat diproses.';

  res.status(status).json({
    success: false,
    message,
    errors: status < 500 && Array.isArray(error.errors) ? error.errors : [],
  });
}
