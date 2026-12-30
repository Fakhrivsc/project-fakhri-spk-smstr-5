# Status Proyek

Status ini mencatat pemeriksaan repo terakhir pada 28 Desember 2026. Angka modul lama tidak digunakan karena sebagian berasal dari mode LocalStorage dan data contoh yang telah dilepas.

## Yang sudah ada di repo

- Frontend React + Vite terpisah di `frontend/` dan menggunakan REST API sebagai sumber data tunggal.
- Backend Express.js + MySQL (`mysql2`), tanpa ORM, di `backend/`.
- Migration schema, CLI pembuatan admin, autentikasi, CRUD katalog, pengelolaan bobot/matriks, kalkulasi SAW, riwayat, serta laporan.
- Backend environment validation dan dukungan TLS MySQL opsional.
- Data database dimulai kosong. Tidak ada akun default, seed katalog, atau hasil rekomendasi bawaan.

## Pemeriksaan terakhir

- `npm.cmd --prefix backend run check`: lulus.
- `npm.cmd --prefix backend test`: 11 lulus, 0 gagal.
- `node frontend/src/utils/sawEngine.test.mjs`: 5 skenario SAW lulus.
- `npm.cmd --prefix frontend run build`: lulus.
- Belum ada uji integrasi dengan instance MySQL atau URL hosting pada sesi pemeriksaan ini.

## Masih diperlukan sebelum dinyatakan siap dipakai

1. Tentukan dan masukkan dataset alternatif, masakan, kriteria, bobot, dan matriks dari sumber proyek yang sudah ditinjau.
2. Jalankan migration pada database target yang benar setelah memeriksa nama/versi dan backup.
3. Buat admin dan lakukan uji CRUD serta hasil SAW terhadap perhitungan acuan dari data yang disetujui.
4. Set environment production, deploy frontend/backend, lalu jalankan smoke test publik termasuk cookie/CORS dan koneksi database.

Build sukses hanya memastikan bundle frontend dapat dibuat; hal itu tidak membuktikan koneksi database atau deployment telah berjalan.
