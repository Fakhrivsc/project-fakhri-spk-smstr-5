# SOT Backend & Database

**Status:** SOT backend yang diturunkan dari PRD dan roadmap proyek.  
**Stack yang ditetapkan pemilik:** Node.js + Express.js, MySQL, SQL langsung tanpa ORM.

## Tujuan

Mendefinisikan ruang lingkup backend API/database untuk aplikasi SPK pemilihan potongan daging sapi dengan SAW. Frontend tetap React + Vite; koneksi dilakukan lewat adapter data yang sudah ada.

## Ketetapan

- API REST JSON dengan prefix `/api/v1`.
- MySQL sebagai database; gunakan driver Node.js dan prepared statements, tanpa ORM.
- Skema baseline memerlukan MySQL 8.0.16+; ID memakai UUID `CHAR(36)`, snapshot memakai JSON, dan bobot/skor memakai DECIMAL.
- Express.js sebagai framework backend.
- Struktur tabel konsep: `users`, `beef_cuts`, `recipes`, `criteria`, `decision_matrices`, `recommendation_histories`.
- Perubahan bobot kriteria dan matriks dilakukan transaksional; bobot aktif harus berjumlah `1.0000`, dan matriks aktif harus lengkap sebelum diterima sebagai satu batch.
- Gunakan DECIMAL untuk bobot/skor, foreign key dan unique constraints. Snapshot riwayat disimpan sebagai JSON MySQL (bukan PostgreSQL JSONB).
- Skema dan migrasi harus ditinjau sebelum diterapkan pada database berisi data.
- Auth admin di server memakai bcrypt untuk hash password dan JWT pada HTTP-only cookie, dengan pengaturan cookie sesuai lingkungan.
- Tidak ada kredensial admin bawaan atau endpoint registrasi; akun awal dibuat melalui perintah CLI lokal setelah skema diterapkan.
- Cookie memakai SameSite terkonfigurasi, Secure di production, CORS dengan origin frontend eksplisit, dan pemeriksaan Origin pada mutasi.
- Endpoint penyimpanan riwayat hanya menerima ID resep; backend menghitung ulang dan menyimpan hasil beserta snapshot lengkap dalam transaksi.
- Gunakan kontrak endpoint dan payload di `docs/API_SPECH.md`.
- Perhitungan SAW terpisah dari route, database, dan UI; patuh PRD dan simpan seluruh parameter hasil pada snapshot.
- Aturan seri mesin SAW: preferensi dibandingkan dengan toleransi `1e-9`; seri membandingkan kontribusi terbobot tertinggi, lalu kode alternatif menaik.
- Frontend melalui `frontend/src/services/storageAdapter.js` selalu memakai API sebagai sumber data. `VITE_API_BASE_URL` wajib; konfigurasi kosong atau gangguan koneksi harus ditampilkan sebagai error tanpa penyimpanan fallback lokal.
- Migration tidak mengisi data katalog atau kriteria. Tidak ada akun default; admin membuat data melalui CLI, lalu mengelola katalog melalui aplikasi.

## Skema konseptual

- `users`: username unik, `password_hash`, nama lengkap, role, waktu dibuat/diubah.
- `beef_cuts`: code unik, nama, tekstur, tingkat lemak, karakteristik, kegunaan, status aktif.
- `recipes`: nama, deskripsi, metode masak, petunjuk potongan, ikon.
- `criteria`: code unik, nama, Benefit/Cost, bobot positif sampai 1, skala, deskripsi.
- `decision_matrices`: FK potongan dan kriteria, skor, unique pasangan potongan-kriteria.
- `recommendation_histories`: user opsional, detail masakan, hasil teratas, skor, JSON snapshot lengkap, timestamp.

Tipe UUID dan strategi penghapusan FK harus ditetapkan konsisten saat fase skema. Riwayat tidak boleh berubah atau kehilangan konteks karena master data diubah/dihapus.

## Keputusan terbuka

Strategi CSRF/CORS untuk origin deployment dan aturan fallback/sinkronisasi adapter ditetapkan pada fase terkait. Laporan backend baseline memakai HTML siap cetak A4 dari snapshot; PDF server-side tidak termasuk baseline. Jangan menjalankan migrasi sebelum persetujuan fase.

## Aturan kerja

Ikuti urutan sumber kebenaran proyek pada `../AGENTS.md`. Jika terjadi konflik, hentikan bagian terdampak dan minta klarifikasi. Lakukan satu fase disetujui, verifikasi relevan, laporkan hasil nyata, lalu berhenti menunggu persetujuan berikutnya.
