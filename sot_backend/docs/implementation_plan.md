# Rencana Implementasi Backend

**Stack yang disetujui:** Express.js + MySQL dengan SQL langsung, tanpa ORM.

Rencana ini merinci fase backend. Persetujuan satu fase tidak otomatis mengizinkan fase berikutnya. Integrasi backend tetap harus menjaga PRD dan adapter frontend.

## Fase 1 — Inspeksi dan kontrak

- Periksa struktur repo, package manager, adapter, autentikasi UI, data saat ini, dan lingkungan lokal MySQL yang tersedia.
- Tetapkan kontrak payload, status, pagination, kebijakan sesi/cookie, dan perilaku fallback adapter.
- Catat keputusan yang belum ada (misalnya lokasi penyimpanan session secret dan format PDF).
- Output: laporan inspeksi dan kontrak yang siap ditinjau; tanpa migrasi data.

## Fase 2 — Fondasi backend

- Buat aplikasi Express terpisah atau pola direktori yang sesuai hasil inspeksi.
- Tambahkan konfigurasi environment tervalidasi, koneksi pool driver MySQL, middleware error, logging aman, dan health check.
- Tambahkan validasi request dan query parameter terparameterisasi.
- Jangan memilih dependensi validasi/token baru sebelum memeriksa dependensi repo dan menyetujui kebutuhan.

## Fase 3 — Skema dan akses data

- Buat skema MySQL terkontrol untuk users, beef_cuts, recipes, criteria, decision_matrices, recommendation_histories.
- Gunakan MySQL 8.0.16+, UUID `CHAR(36)` untuk kompatibilitas API, timestamp UTC, DECIMAL untuk bobot/skor, dan JSON untuk snapshot.
- Tambahkan unique key, foreign key, check constraints bila versi MySQL mendukung, dan indeks yang diperlukan.
- Siapkan skrip migrasi yang dapat ditinjau dan strategi rollback. Jangan jalankan pada database berisi data tanpa persetujuan eksplisit.
- Pastikan constraint penghapusan tidak merusak riwayat (gunakan snapshot dan kebijakan FK yang tepat).

## Fase 4 — Auth dan CRUD katalog

- Implementasikan login/logout/me admin dan middleware otorisasi server.
- Implementasikan CRUD cuts dan recipes sesuai API spec.
- Gunakan hash bcrypt; JWT pada HTTP-only cookie; atur Secure/SameSite/CSRF/CORS sesuai deployment yang disetujui.

## Fase 5 — Kriteria, bobot, dan matriks

- Implementasikan baca kriteria/matriks dan pembaruan transaksional.
- Validasi semua bobot bersama-sama agar total 1.00; tolak seluruh batch jika salah.
- Validasi skor pada skala yang ditetapkan dan cakupan pasangan alternatif-kriteria.

## Fase 6 — Mesin SAW

- Implementasikan modul domain terpisah dari Express dan SQL.
- Uji data acuan independen, Benefit/Cost, skor seragam, nilai nol, input hilang, bobot invalid, pembagian nol, dan seri.
- Tidak boleh menyunting hasil acuan untuk menutupi bug.

## Fase 7 — Kalkulasi, snapshot, dan riwayat

- Hubungkan endpoint calculate ke pembacaan data konsisten.
- Simpan hasil dan snapshot secara atomik dari `recipeId`; server menghitung ulang dan tidak mempercayai skor dari klien.
- Implementasikan pencarian/pagination riwayat dan buka ulang dari snapshot, bukan menghitung ulang dengan data master terkini.

## Fase 8 — Laporan

- Format: HTML mandiri siap cetak A4 landscape; pengguna dapat mencetak atau menyimpan PDF melalui browser. Tidak ada PDF renderer server/dependensi baru.
- Endpoint admin mengambil snapshot riwayat yang dipilih, meng-escape teks, dan tidak menghitung ulang dari master data.

## Fase 9 — Integrasi frontend dan verifikasi

- Integrasikan melalui `frontend/src/services/storageAdapter.js`, pertahankan kontrak data komponen.
- Mode integrasi diaktifkan hanya jika `VITE_API_BASE_URL` disetel. Saat tidak disetel aplikasi tetap memakai DEMO LocalStorage.
- Saat API dikonfigurasi, API menjadi sumber data otoritatif. Kegagalan koneksi ditampilkan pada layar startup; aplikasi tidak diam-diam berpindah ke LocalStorage dan tidak mengantrekan perubahan offline. Setelah koneksi pulih, muat ulang untuk mengambil kondisi server terbaru; tidak ada penggabungan konflik lokal.
- Verifikasi akses, validasi, SAW dengan acuan, riwayat, laporan, responsivitas, dan build sesuai lingkup.

## Definition of Done per fase

Kriteria fase terpenuhi, perubahan minimal, pemeriksaan relevan benar-benar dijalankan dan dilaporkan, tidak ada perubahan scope, risiko/keputusan terbuka dicatat, dan agen berhenti menunggu persetujuan fase berikutnya. Migrasi, reset database, ZIP final, serta deployment tidak dilakukan tanpa instruksi eksplisit.
