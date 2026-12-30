const readInteger = (name, value, { min, max }) => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    throw new Error(`${name} harus berupa bilangan bulat antara ${min} dan ${max}.`);
  }
  return parsed;
};

const readRequired = (name, env) => {
  const value = env[name]?.trim();
  if (!value) throw new Error(`Environment ${name} wajib diisi.`);
  return value;
};

const readBoolean = (name, value, fallback = false) => {
  if (value === undefined || value === '') return fallback;
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`${name} harus bernilai true atau false.`);
};

export function loadConfig(env = process.env) {
  const nodeEnv = env.NODE_ENV || 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV harus development, test, atau production.');
  }

  const frontendUrl = new URL(env.FRONTEND_ORIGIN || 'http://localhost:3000');
  if (frontendUrl.origin !== (env.FRONTEND_ORIGIN || 'http://localhost:3000')) {
    throw new Error('FRONTEND_ORIGIN harus berupa origin lengkap tanpa path.');
  }
  const jwtSecret = readRequired('JWT_SECRET', env);
  if (Buffer.byteLength(jwtSecret, 'utf8') < 32 || jwtSecret === 'change-this-secret-to-a-random-value') {
    throw new Error('JWT_SECRET harus berisi sedikitnya 32 byte acak dan bukan nilai contoh.');
  }
  const cookieSameSite = env.COOKIE_SAME_SITE || 'Lax';
  if (!['Strict', 'Lax', 'None'].includes(cookieSameSite)) {
    throw new Error('COOKIE_SAME_SITE harus Strict, Lax, atau None.');
  }
  if (nodeEnv === 'production' && frontendUrl.protocol !== 'https:') {
    throw new Error('FRONTEND_ORIGIN harus memakai HTTPS saat NODE_ENV=production.');
  }
  if (nodeEnv !== 'production' && cookieSameSite === 'None') {
    throw new Error('COOKIE_SAME_SITE=None hanya dapat digunakan saat NODE_ENV=production.');
  }
  const databaseSslEnabled = readBoolean('DB_SSL_ENABLED', env.DB_SSL_ENABLED, false);
  const databaseSslCa = env.DB_SSL_CA?.trim() || undefined;
  if (databaseSslCa && !databaseSslEnabled) throw new Error('DB_SSL_CA hanya dapat diisi jika DB_SSL_ENABLED=true.');

  return Object.freeze({
    nodeEnv,
    port: readInteger('PORT', env.PORT || '4000', { min: 1, max: 65535 }),
    frontendOrigin: frontendUrl.origin,
    jwtSecret,
    cookieSameSite,
    database: Object.freeze({
      host: readRequired('DB_HOST', env),
      port: readInteger('DB_PORT', env.DB_PORT || '3306', { min: 1, max: 65535 }),
      user: readRequired('DB_USER', env),
      password: env.DB_PASSWORD ?? '',
      name: readRequired('DB_NAME', env),
      connectionLimit: readInteger('DB_CONNECTION_LIMIT', env.DB_CONNECTION_LIMIT || '10', { min: 1, max: 100 }),
      ssl: databaseSslEnabled
        ? Object.freeze({ rejectUnauthorized: true, ...(databaseSslCa ? { ca: databaseSslCa } : {}) })
        : undefined,
    }),
  });
}
