import mysql from 'mysql2/promise';

let pool;

export function createPool(databaseConfig) {
  if (pool) return pool;
  pool = mysql.createPool({
    ...databaseConfig,
    waitForConnections: true,
    connectionLimit: databaseConfig.connectionLimit,
    ssl: databaseConfig.ssl,
    queueLimit: 0,
    charset: 'utf8mb4',
    timezone: 'local',
    decimalNumbers: false,
  });
  return pool;
}

export function getPool() {
  if (!pool) throw new Error('Pool MySQL belum diinisialisasi.');
  return pool;
}

// Selalu gunakan placeholders dan values; jangan interpolasi input ke dalam SQL.
export async function execute(sql, values = []) {
  return getPool().execute(sql, values);
}

export async function withTransaction(work) {
  const connection = await getPool().getConnection();
  let transactionStarted = false;
  try {
    await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
    await connection.beginTransaction();
    transactionStarted = true;
    const result = await work(connection);
    await connection.commit();
    transactionStarted = false;
    return result;
  } catch (error) {
    if (transactionStarted) {
      try {
        await connection.rollback();
      } catch {
        // Keep the original operation error; always release the connection below.
      }
    }
    throw error;
  } finally {
    connection.release();
  }
}

export async function closePool() {
  if (!pool) return;
  const activePool = pool;
  pool = undefined;
  await activePool.end();
}
