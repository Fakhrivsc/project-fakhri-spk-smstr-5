import bcrypt from 'bcryptjs';
import { randomUUID } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';
import { loadConfig } from '../src/config/env.js';
import { createPool, closePool } from '../src/db/pool.js';
import { insertAdmin } from '../src/repositories/userRepository.js';

function readHidden(prompt) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== 'function') {
    return Promise.reject(new Error('Perintah ini harus dijalankan dari terminal interaktif.'));
  }
  return new Promise((resolve, reject) => {
    let value = '';
    const finish = (error) => {
      stdin.off('data', onData);
      stdin.setRawMode(false);
      stdin.pause();
      stdout.write('\n');
      if (error) reject(error);
      else resolve(value);
    };
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') return finish(new Error('Dibatalkan.'));
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u007f' || character === '\b') {
          if (value.length) {
            value = value.slice(0, -1);
            stdout.write('\b \b');
          }
          continue;
        }
        if (character >= ' ') {
          value += character;
          stdout.write('*');
        }
      }
    };
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on('data', onData);
  });
}

async function main() {
  const config = loadConfig();
  createPool({
    host: config.database.host,
    port: config.database.port,
    user: config.database.user,
    password: config.database.password,
    database: config.database.name,
    connectionLimit: config.database.connectionLimit,
    ssl: config.database.ssl,
  });

  const readline = createInterface({ input: stdin, output: stdout });
  const username = (await readline.question('Username admin (3–50 karakter, huruf/angka/._-): ')).trim();
  const fullName = (await readline.question('Nama lengkap: ')).trim();
  readline.close();

  if (!/^[A-Za-z0-9_.-]{3,50}$/.test(username)) throw new Error('Format username tidak valid.');
  if (!fullName || fullName.length > 100) throw new Error('Nama lengkap wajib diisi (maksimal 100 karakter).');

  const password = await readHidden('Kata sandi baru (12–72 byte): ');
  const confirmation = await readHidden('Ulangi kata sandi: ');
  if (Buffer.byteLength(password, 'utf8') < 12 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new Error('Kata sandi harus sepanjang 12–72 byte untuk kompatibilitas bcrypt.');
  }
  if (password !== confirmation) throw new Error('Konfirmasi kata sandi tidak cocok.');

  const passwordHash = await bcrypt.hash(password, 12);
  await insertAdmin({ id: randomUUID(), username, passwordHash, fullName });
  stdout.write('Admin berhasil dibuat. Simpan kata sandi di pengelola kredensial yang aman.\n');
}

try {
  await main();
} catch (error) {
  console.error(`Admin tidak dibuat: ${error.message}`);
  process.exitCode = 1;
} finally {
  await closePool().catch(() => {});
}
