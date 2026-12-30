# Panduan Persiapan Hosting

Panduan ini menyiapkan deployment full-stack tanpa memilih atau membuat akun pada layanan hosting tertentu. Nama domain dan alamat layanan di bawah adalah placeholder.

## Kondisi sekarang

- Frontend dan backend telah berada di folder terpisah.
- Frontend dapat di-build dengan Vite dan memiliki konfigurasi rewrite SPA di `frontend/vercel.json`.
- Backend menerima konfigurasi melalui environment variables dan perintah production-nya adalah `npm start`.
- Database migration masih harus ditinjau dan dijalankan manual.
- Database dimulai kosong. Data proyek yang sudah disetujui harus dimasukkan lewat panel admin sebelum kalkulasi digunakan.
- Perlu uji integrasi dengan MySQL yang berjalan sebelum menyatakan deployment layak.

## Tahap 1 — Verifikasi lokal dengan MySQL

1. Pasang MySQL 8.0.16+ dan buat database kosong serta user dengan hak minimum untuk aplikasi.
2. Di `backend/`, salin `.env.example` menjadi `.env`; isi konfigurasi lokal dan `JWT_SECRET` acak sedikitnya 32 byte.
3. Tinjau `backend/database/migrations/001_initial_schema.up.sql`, pastikan nama database benar, lalu jalankan migration satu kali. Migration tidak otomatis dijalankan saat server hidup.
4. Jalankan `npm run admin:create`, lalu hidupkan API dengan `npm run dev`.
5. Di terminal lain jalankan frontend dari `frontend/` dengan `npm run dev`; gunakan `VITE_API_BASE_URL=http://localhost:4000/api/v1` pada `frontend/.env`.
6. Uji katalog, kalkulasi SAW, login/logout, CRUD, update bobot/matriks, riwayat, dan laporan di browser.

Jangan jalankan migration `001_initial_schema.down.sql` pada database berisi data. File tersebut menghapus seluruh tabel baseline.

## Tahap 2 — Siapkan environment production

Gunakan HTTPS untuk frontend dan API. Contoh nilai, ganti domain sesuai layanan sebenarnya:

| Environment | Contoh / aturan |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Diisi oleh hosting backend |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Kredensial MySQL production; jangan commit |
| `DB_CONNECTION_LIMIT` | Sesuaikan batas koneksi layanan database |
| `DB_SSL_ENABLED` | `true` bila provider database meminta koneksi TLS |
| `DB_SSL_CA` | PEM CA jika provider meminta CA khusus; kosongkan jika CA publik sudah dipercaya runtime |
| `FRONTEND_ORIGIN` | Origin frontend saja, mis. `https://app.example.com` tanpa path |
| `JWT_SECRET` | Nilai acak, minimum 32 byte, simpan sebagai secret layanan |
| `COOKIE_SAME_SITE` | `Lax` untuk frontend/API satu site; `None` untuk cross-site dan wajib HTTPS/Secure |
| `VITE_API_BASE_URL` | URL API lengkap, mis. `https://api.example.com/api/v1` |

Backend menggunakan CORS dengan satu `FRONTEND_ORIGIN` tepat dan cookie credential. Hindari wildcard origin. Batasi akses jaringan MySQL ke backend bila layanan mendukungnya.

`VITE_API_BASE_URL` dibaca pada waktu build frontend. Set nilainya sebelum menjalankan build/deploy frontend.

## Tahap 3 — Deploy database, lalu backend

1. Buat database production baru. Jangan gunakan database lain atau menjalankan migration tanpa memeriksa nama target.
2. Terapkan migration up yang telah ditinjau. Jangan jalankan migration down untuk rollback production; pulihkan backup atau siapkan migration korektif yang terpisah.
3. Buat akun admin dari terminal interaktif tepercaya yang memiliki environment database production. Bila environment disuntikkan oleh hosting, jalankan `node scripts/create-admin.js` dari folder `backend/`; jangan gunakan `npm run admin:create` di shell hosting yang tidak memiliki file `.env`, karena script npm itu memang memuat `.env` lokal. Password dimasukkan secara tersembunyi dan tidak dicatat ke log.
4. Deploy folder `backend/` sebagai layanan Node.js dengan Node 20.6+ dan start command `npm start`. Isi environment variables melalui pengaturan rahasia hosting, bukan file yang di-commit.
5. Pastikan `GET /api/v1/health` memberi status aktif dan `GET /api/v1/health/ready` memastikan MySQL terhubung.
6. Masukkan data alternatif, masakan, kriteria, bobot, dan matriks yang sudah ditinjau melalui admin. Jangan membuat data penelitian sendiri untuk mengisi database.

## Tahap 4 — Deploy frontend

1. Set root directory proyek frontend ke `frontend/` pada layanan hosting frontend.
2. Build command: `npm run build`; output directory: `dist`.
3. Isi `VITE_API_BASE_URL` dengan URL backend production sebelum build.
4. Pastikan rewrite seluruh route SPA mengarah ke `index.html` (konfigurasi tersedia di `frontend/vercel.json`).

## Tahap 5 — Pemeriksaan sesudah deploy

- Buka halaman publik dan periksa katalog serta kalkulasi.
- Login admin dengan akun yang dibuat; uji logout dan akses admin tanpa sesi.
- Uji satu operasi baca dan tulis katalog, bobot, serta matriks pada data yang disiapkan.
- Simpan hasil, buka snapshot riwayat, lalu cetak laporan.
- Periksa browser network untuk CORS/cookie; login harus mempertahankan sesi sesuai `SameSite` dan HTTPS.
- Periksa layout desktop/mobile, log backend, dan indikator readiness MySQL.
- Pastikan `.env`, password, JWT secret, dan certificate private tidak ada dalam Git atau bundle frontend.
- Siapkan backup database otomatis dan prosedur pemulihan sebelum pengguna memakai data penting.

## Kriteria siap diumumkan

Deployment baru layak diumumkan setelah koneksi DB, data proyek tervalidasi, auth, CRUD, kalkulasi, riwayat, laporan, CORS/cookie, dan smoke test URL publik berhasil. Uji SUS bukan prasyarat teknis hosting, tetapi dibutuhkan jika presentasi menyatakan hasil kelayakan/usability. Kesiapan konfigurasi saja bukan bukti bahwa sistem sudah live atau siap dipakai untuk penelitian.
