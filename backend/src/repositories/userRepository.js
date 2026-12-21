import { execute } from '../db/pool.js';

export async function findUserByUsername(username) {
  const [rows] = await execute(
    'SELECT id, username, password_hash AS passwordHash, full_name AS fullName, role FROM users WHERE username = ? LIMIT 1',
    [username],
  );
  return rows[0] || null;
}

export async function findUserById(id) {
  const [rows] = await execute(
    'SELECT id, username, full_name AS fullName, role FROM users WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] || null;
}

export async function insertAdmin({ id, username, passwordHash, fullName }) {
  await execute(
    'INSERT INTO users (id, username, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
    [id, username, passwordHash, fullName, 'ADMIN'],
  );
}
