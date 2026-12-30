import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../src/config/env.js';

const baseEnv = {
  NODE_ENV: 'development',
  DB_HOST: '127.0.0.1',
  DB_PORT: '3306',
  DB_USER: 'spk_app',
  DB_PASSWORD: '',
  DB_NAME: 'spk_daging_sapi',
  JWT_SECRET: '0123456789abcdef0123456789abcdef',
};

test('loads MySQL TLS configuration only when explicitly enabled', () => {
  assert.equal(loadConfig(baseEnv).database.ssl, undefined);
  const secure = loadConfig({ ...baseEnv, DB_SSL_ENABLED: 'true', DB_SSL_CA: 'test-ca' });
  assert.equal(secure.database.ssl.rejectUnauthorized, true);
  assert.equal(secure.database.ssl.ca, 'test-ca');
});

test('rejects invalid TLS flags and a CA certificate while TLS is disabled', () => {
  assert.throws(() => loadConfig({ ...baseEnv, DB_SSL_ENABLED: 'yes' }), /DB_SSL_ENABLED/);
  assert.throws(() => loadConfig({ ...baseEnv, DB_SSL_CA: 'test-ca' }), /DB_SSL_CA/);
});

test('requires HTTPS frontend origin in production', () => {
  assert.throws(() => loadConfig({ ...baseEnv, NODE_ENV: 'production' }), /HTTPS/);
  assert.equal(loadConfig({ ...baseEnv, NODE_ENV: 'production', FRONTEND_ORIGIN: 'https://app.example.com' }).nodeEnv, 'production');
});
