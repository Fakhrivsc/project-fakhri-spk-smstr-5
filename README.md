# BeefChoice — SPK Daging Sapi Metode SAW

Aplikasi web untuk membantu memilih bagian daging berdasarkan jenis masakan dengan metode Simple Additive Weighting (SAW). Frontend dan backend terpisah. Aplikasi tidak menyediakan data contoh, akun default, maupun penyimpanan fallback di browser.

## Teknologi

- Frontend: React 18 dan Vite 6 (`frontend/`)
- Backend: Express.js dan MySQL melalui `mysql2`, tanpa ORM (`backend/`)
- API: REST di `/api/v1`

## Menjalankan lokal

1. Gunakan Node.js 20.6 atau lebih baru.
2. Siapkan MySQL dan database kosong. Tinjau lalu jalankan migration `backend/database/migrations/001_initial_schema.up.sql` pada target yang benar.
3. Dari `backend/`, salin `.env.example` menjadi `.env`, isi koneksi MySQL dan secret JWT, lalu jalankan `npm install` dan `npm run admin:create`.
4. Masukkan data yang sudah ditetapkan dan diverifikasi lewat panel admin. Migration tidak mengisi katalog atau nilai penilaian.
5. Jalankan backend dengan `npm run dev`.
6. Dari `frontend/`, salin `.env.example` menjadi `.env`, pastikan `VITE_API_BASE_URL=http://localhost:4000/api/v1`, jalankan `npm install`, lalu `npm run dev`.

Frontend hanya menggunakan backend. Bila URL API tidak dikonfigurasi atau backend gagal dimuat, aplikasi menampilkan error dan tidak berpindah ke data lokal.

## Pemeriksaan

```powershell
npm.cmd --prefix backend run check
npm.cmd --prefix backend test
node frontend/src/utils/sawEngine.test.mjs
npm.cmd --prefix frontend run build
```

Test SAW memakai fixture khusus pengujian dan tidak memasukkan data tersebut ke database atau aplikasi yang berjalan.

## Hosting

Lihat [DEPLOYMENT-GUIDE.md](DEPLOYMENT-GUIDE.md). Deployment memerlukan database MySQL, konfigurasi environment production, URL frontend/backend HTTPS, dan smoke test publik. Jangan anggap sistem siap dipakai pengguna sebelum data proyek yang sah dimasukkan dan diuji.

## Dokumen sumber

- [PRD](PRD.md)
- [Rencana implementasi](IMPLEMENTATION_PLAN.md)
- [Panduan UI](UI-GUIDELINE.md)
- [Kontrak kerja agen](AGENTS.md)
