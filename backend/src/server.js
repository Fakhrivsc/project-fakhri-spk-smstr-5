import { createApp } from './app.js';
import { loadConfig } from './config/env.js';
import { closePool, createPool } from './db/pool.js';
import { logger } from './lib/logger.js';

let config;
try {
  config = loadConfig();
} catch (error) {
  console.error(`Konfigurasi backend tidak valid: ${error.message}`);
  process.exit(1);
}

createPool({
  host: config.database.host,
  port: config.database.port,
  user: config.database.user,
  password: config.database.password,
  database: config.database.name,
  connectionLimit: config.database.connectionLimit,
  ssl: config.database.ssl,
});

const server = createApp(config).listen(config.port, () => {
  logger.info('Backend berjalan.', { port: config.port, nodeEnv: config.nodeEnv });
});

let shuttingDown = false;
const shutdown = (signal) => {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info('Backend berhenti.', { signal });
  server.close(async (error) => {
    try {
      await closePool();
    } catch (poolError) {
      logger.error('Pool database gagal ditutup.', { errorName: poolError.name || 'Error' });
      process.exitCode = 1;
    }
    if (error) process.exitCode = 1;
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
