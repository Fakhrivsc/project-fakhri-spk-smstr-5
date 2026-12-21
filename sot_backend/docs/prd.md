# PRD Backend — SPK Daging Sapi SAW

- Versi: 1.0
- Status: SOT backend turunan PRD root
- Backend: Node.js + Express.js
- Database: MySQL
- Akses database: SQL langsung melalui driver MySQL; tanpa ORM
- Frontend: React + Vite (dipertahankan)

## 1. Tujuan

Menyediakan REST API dan penyimpanan persisten untuk aplikasi pemilihan potongan daging sapi berdasarkan masakan menggunakan metode SAW. Backend melayani katalog, autentikasi admin, pengelolaan data penilaian, kalkulasi, riwayat, dan laporan.

## 2. Aktor dan otorisasi

- Pengguna publik dapat membaca katalog dan meminta rekomendasi.
- Admin yang terautentikasi dapat mengubah data, bobot, matriks, dan mengelola arsip sesuai API spec.
- Semua pemeriksaan hak admin harus dilakukan di middleware/server pada setiap endpoint terlindungi. Menyembunyikan tombol di UI tidak cukup.
- Akun pengguna non-admin dan kepemilikan riwayat per pengguna bersifat opsional dan tidak termasuk baseline sampai disetujui.

## 3. Fitur backend

1. Login, logout, dan identitas sesi admin.
2. CRUD potongan daging dan jenis masakan.
3. Baca kriteria, ubah bobot sebagai satu set tervalidasi, baca/perbarui matriks.
4. Kalkulasi SAW server-side yang dapat ditelusuri.
5. Simpan dan baca snapshot riwayat; hapus arsip sesuai hak admin.
6. Sediakan laporan hasil yang konsisten dengan snapshot terpilih.

## 4. Aturan SAW dan data

- Benefit: `r_ij = x_ij / max(x_j)`; Cost: `r_ij = min(x_j) / x_ij`.
- Preferensi `V_i = Σ(w_j × r_ij)`, peringkat menurun.
- Total bobot harus tepat 1.00 (100%) sesuai toleransi yang ditetapkan implementasi serta disimpan sebagai nilai desimal, bukan floating point biner.
- Validasi input hilang, nonnumerik, di luar skala, nol pada cost, bobot tidak valid, dan kasus nilai seragam secara eksplisit.
- Gunakan presisi internal penuh; pembulatan hanya pada serialisasi/tampilan. Aturan seri konsisten dan terdokumentasi.
- Mesin backend memperlakukan selisih skor sampai `1e-9` sebagai seri; seri dipecahkan dengan kontribusi terbobot tertinggi, lalu kode alternatif menaik.
- Snapshot menyimpan versi/cap waktu, nama masakan, alternatif, kriteria, atribut, bobot, nilai matriks relevan, skor normalisasi/terbobot, preferensi, ranking, dan aturan seri agar riwayat tidak berubah ketika master data berubah.
- Data awal demonstrasi harus diberi label DEMO dan tidak boleh dinyatakan sebagai data penelitian aktual.

## 5. Kebutuhan nonfungsional

- JSON konsisten, validasi server-side, error informatif tanpa membocorkan stack trace/secret.
- Kredensial disimpan sebagai hash bcrypt. Sesi menggunakan JWT pada HTTP-only cookie, dengan konfigurasi cookie aman sesuai lingkungan.
- Gunakan parameterized queries/prepared statements; jangan gabungkan input pengguna ke SQL.
- Gunakan transaksi untuk perubahan multi-row seperti pembaruan semua bobot, matriks batch, dan penyimpanan hasil beserta snapshot.
- Secret hanya dari environment server; sediakan contoh nama variabel tanpa nilai rahasia.
- Pertahankan kontrak adapter `frontend/src/services/storageAdapter.js` saat integrasi frontend. API aktif bila `VITE_API_BASE_URL` dikonfigurasi; tanpa konfigurasi aplikasi berjalan pada data DEMO lokal. Dalam mode API, gangguan koneksi harus terlihat dan tidak boleh memicu fallback/penulisan lokal otomatis.

## 6. Kriteria penerimaan

- Endpoint baca publik berfungsi; semua mutasi admin ditolak untuk sesi tanpa hak.
- CRUD memvalidasi masukan dan constraint database.
- Bobot salah total dan matriks invalid ditolak tanpa perubahan parsial.
- Kalkulasi cocok dengan hasil acuan independen untuk Benefit, Cost, bobot, seri, serta kasus batas.
- Riwayat dapat dibuka kembali dengan nilai dan ranking yang sama setelah master data diubah.
- Error API memakai bentuk standar dan kode status yang sesuai.
- Tidak ada ORM; query MySQL memakai driver langsung dan parameter binding.

## 7. Di luar ruang lingkup

Pembayaran, e-commerce, integrasi pihak ketiga, AI/ML, akun pengguna umum wajib, dan deployment produksi. PDF server-side melalui Puppeteer/headless Chromium di luar baseline; laporan tersedia sebagai HTML siap cetak yang dapat disimpan ke PDF melalui browser.
