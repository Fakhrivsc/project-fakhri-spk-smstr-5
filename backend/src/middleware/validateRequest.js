const isPlainObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

// Each validator returns null for valid input or a short, safe message for invalid input.
export const validators = Object.freeze({
  requiredString: ({ max = 255 } = {}) => (value, { present }) =>
    present && typeof value === 'string' && value.trim().length > 0 && value.length <= max
      ? null
      : `Harus berupa teks wajib (maksimal ${max} karakter).`,
  optionalString: ({ max = 255 } = {}) => (value) =>
    value === undefined || (typeof value === 'string' && value.length <= max)
      ? null
      : `Harus berupa teks maksimal ${max} karakter.`,
  positiveInteger: ({ required = true, max = Number.MAX_SAFE_INTEGER } = {}) => (value, { present }) => {
    if (!present && !required) return null;
    const parsed = typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : value;
    return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= max
      ? null
      : `Harus berupa bilangan bulat antara 1 dan ${max}.`;
  },
  enumValue: (allowedValues, { required = true } = {}) => (value, { present }) =>
    !present && !required ? null : allowedValues.includes(value) ? null : 'Nilai tidak termasuk pilihan yang diizinkan.',
  boolean: ({ required = true } = {}) => (value, { present }) =>
    !present && !required ? null : typeof value === 'boolean' ? null : 'Harus berupa boolean.',
  uuid: ({ required = true } = {}) => (value, { present }) => {
    if (!present && !required) return null;
    return typeof value === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
      ? null
      : 'Harus berupa UUID yang valid.';
  },
});

/**
 * Validates selected request sections and rejects unrecognized fields.
 * Example: validateRequest({ body: { recipeId: validators.requiredString({ max: 36 }) } })
 */
export function validateRequest(schema) {
  return (req, res, next) => {
    const errors = [];
    for (const [section, fields] of Object.entries(schema)) {
      const values = req[section] ?? {};
      if (!isPlainObject(values)) {
        errors.push({ field: section, message: 'Bagian request harus berupa objek.' });
        continue;
      }

      const allowed = new Set(Object.keys(fields));
      for (const field of Object.keys(values)) {
        if (!allowed.has(field)) errors.push({ field: `${section}.${field}`, message: 'Field tidak dikenal.' });
      }

      for (const [field, validator] of Object.entries(fields)) {
        const present = Object.prototype.hasOwnProperty.call(values, field);
        const message = validator(present ? values[field] : undefined, { present, req, section, field });
        if (message) errors.push({ field: `${section}.${field}`, message });
      }
    }

    if (errors.length) {
      return res.status(400).json({ success: false, message: 'Validasi request gagal.', errors });
    }
    return next();
  };
}
