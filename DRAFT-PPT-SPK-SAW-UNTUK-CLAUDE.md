# Draft Presentasi — SPK Pemilihan Bagian Daging Sapi dengan Metode SAW

**Tujuan dokumen:** naskah isi dan arahan visual untuk dibuat menjadi PowerPoint melalui Claude AI.  
**Status:** draft materi. Nama presenter, institusi, dosen pembimbing, tanggal, screenshot aplikasi, hasil black-box, dan hasil SUS perlu diisi/diverifikasi sebelum presentasi final.

## Catatan sumber dan batas klaim

- Urutan 12 slide mengikuti permintaan pemilik proyek: judul, lalu 11 topik bernomor.
- `MODULE-DOCUMENTATION.md`, PRD, SOT backend, kode, skema database, dan tes dipakai sebagai sumber fakta proyek. Jika dokumen modul lama berbeda dengan implementasi/SOT terbaru, gunakan implementasi terbaru.
- Foto contoh yang dilampirkan hanya menjadi acuan bentuk tabel pengujian black-box. Nama aplikasi, tampilan login/reset password, isi pengujian, dan ornamen biru-kuning pada foto bukan persyaratan produk ini.
- Semua data awal potongan, resep, kriteria, bobot, dan skor penilaian adalah **DEMO**. Jangan menyebutnya data penelitian aktual.
- Unit test dan build tersedia, tetapi bukti pengujian black-box melalui antarmuka, koneksi MySQL langsung, serta studi SUS dengan responden belum tersedia. Gunakan label “rencana”, “belum diuji”, atau placeholder pada bagian tersebut. Jangan mengisi hasil SUS dengan angka rekaan.
- Implementasi saat ini memakai satu set bobot dan satu matriks aktif untuk semua resep. Pemilihan resep menjadi konteks analisis; bobot/matriks khusus per resep belum tersedia dalam skema.

---

## Prompt siap ditempel ke Claude AI

```text
Buat presentasi PowerPoint akademik berbahasa Indonesia berdasarkan materi 12 slide di bawah ini. Gunakan rasio 16:9, gaya profesional, bersih, dan mudah dibaca saat diproyeksikan. Ikuti identitas visual aplikasi: putih/abu sangat muda, charcoal/hitam, teks gelap, dan aksen merah lembut (#E54852). Hindari ornamen ramai.

PENTING:
1. Jangan mengarang nama, institusi, dosen, data penelitian, screenshot aplikasi, hasil black-box, jumlah responden, atau skor SUS. Tampilkan placeholder [ISI ...] bila belum tersedia.
2. Semua dataset awal sistem adalah DEMO, bukan data penelitian aktual.
3. Black-box pada slide adalah rancangan kasus uji. Kolom kesimpulan harus bertuliskan “Belum diuji” sampai ada bukti pengujian aktual. Gambar terlampir hanya contoh tata letak tabel black-box, bukan screenshot aplikasi proyek.
4. SUS belum dilakukan. Tampilkan metode, kuesioner, rumus, dan placeholder hasil; jangan menampilkan skor kelayakan seolah-olah sudah ada.
5. Sistem memakai React + Vite, Express.js, MySQL, dan driver mysql2 tanpa ORM. Integrasi frontend aktif jika VITE_API_BASE_URL diatur; mode tanpa konfigurasi tetap DEMO LocalStorage.
6. Rekomendasi SAW adalah hasil model matematis berbasis kriteria, bukan jaminan kualitas masakan.
7. Pertahankan urutan dan topik slide. Boleh merapikan kalimat, tetapi jangan mengubah fakta teknis.

Gunakan diagram arsitektur dan ERD yang sederhana, bukan paragraf panjang. Untuk slide tampilan inti, sediakan kotak placeholder screenshot dengan label screenshot yang perlu diambil dari aplikasi asli. Untuk slide black-box, adaptasikan format tabel contoh: No, komponen yang diuji, tampilan aplikasi, aktivitas, hasil yang diharapkan, kesimpulan.
```

---

## Naskah 12 slide

### Slide 1 — Judul

**Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi untuk Pengolahan Masakan Menggunakan Metode Simple Additive Weighting (SAW)**

- Disusun oleh: **[Nama presenter]**
- **[Program studi / institusi]**
- Dosen pembimbing/penguji: **[Nama, bila diperlukan]**
- **[Bulan dan tahun presentasi]**

**Arahan visual:** hero sederhana; foto potongan daging yang relevan dan netral; aksen merah lembut. Jangan memakai klaim “akurat 100%”.

**Catatan presenter:** Perkenalkan sistem sebagai alat bantu pengambilan keputusan yang menyusun ranking berdasarkan kriteria dan bobot yang dimasukkan.

### Slide 2 — Latar Belakang Masalah

- Berbagai masakan memerlukan karakter potongan yang berbeda: empuk untuk olahan cepat, atau tahan pemanasan lama untuk masakan berkuah/ungkep.
- Pemilihan dapat melibatkan beberapa pertimbangan sekaligus, seperti keempukan, kandungan lemak, ketahanan rebusan, dan daya serap bumbu.
- Sistem menyediakan cara penilaian yang terstruktur melalui pembobotan kriteria dan metode SAW.
- Hasil disajikan sebagai skor preferensi dan urutan alternatif agar alasan keputusan dapat ditinjau.

**Arahan visual:** alur “kebutuhan masakan → kriteria → pembobotan → ranking potongan”. Gunakan ikon sederhana, bukan statistik tanpa sumber.

**Catatan presenter:** Ini adalah konteks dan tujuan perancangan berdasarkan PRD. Hindari menyatakan bahwa pengguna pasti salah memilih atau menyebut besaran dampak tanpa penelitian pendukung.

### Slide 3 — Rumusan Masalah

1. Bagaimana membangun sistem yang membantu memilih potongan daging sesuai jenis masakan melalui beberapa kriteria?
2. Bagaimana menerapkan SAW untuk mengolah bobot dan nilai alternatif menjadi ranking yang dapat diperiksa?
3. Bagaimana menyimpan hasil dan parameter perhitungan agar keputusan terdahulu dapat ditinjau kembali?

**Arahan visual:** tiga pertanyaan dalam kartu bernomor; satu ikon per pertanyaan.

### Slide 4 — Batasan Sistem

- Aplikasi web: frontend React + Vite; backend Express.js; MySQL melalui `mysql2`, **tanpa ORM**.
- Dataset DEMO awal: **5 potongan daging, 6 jenis masakan, 4 kriteria**; skor matriks berskala 1–5 (API menerima sampai dua angka desimal).
- Kriteria DEMO: keempukan (Benefit), kandungan lemak (Cost), ketahanan rebusan (Benefit), daya serap bumbu (Benefit). Bobot awal 30%, 20%, 25%, 25% (total 100%).
- SAW: Benefit `rᵢⱼ = xᵢⱼ / max(xⱼ)`; Cost `rᵢⱼ = min(xⱼ) / xᵢ`; preferensi `Vᵢ = Σ(wⱼ × rᵢⱼ)`. Ranking menurun; pembulatan hanya untuk tampilan.
- Implementasi sekarang memakai bobot/matriks aktif global, bukan konfigurasi terpisah untuk tiap resep.
- Hasil adalah rekomendasi model penilaian, bukan jaminan kualitas atau keamanan masakan.
- Tidak termasuk AI/ML, e-commerce, pembayaran, aplikasi mobile native, dan deployment produksi.

**Arahan visual:** sorot angka “5 / 6 / 4” dengan label jelas “dataset DEMO awal”. Letakkan aturan Benefit dan Cost dalam rumus mini.

**Catatan presenter:** nilai dan bobot di atas adalah nilai demonstrasi. Jika ada data penelitian/validasi pakar, ganti hanya setelah sumber dan persetujuannya jelas.

### Slide 5 — Arsitektur Sistem

```mermaid
flowchart LR
  U[Pengguna / Admin] --> FE[React + Vite\nUI dan storageAdapter]
  FE -->|REST JSON /api/v1| API[Express.js API]
  API --> AUTH[Auth, validasi, middleware keamanan]
  API --> SAW[Service SAW dan snapshot]
  AUTH --> DBL[Repository SQL / mysql2]
  SAW --> DBL
  DBL --> DB[(MySQL)]
  FE -. tanpa VITE_API_BASE_URL .-> DEMO[LocalStorage DEMO]
```

- Endpoint dikelompokkan untuk auth, potongan, resep, kriteria, matriks, SAW, riwayat, dan laporan.
- Admin memakai autentikasi server; kredensial di-hash bcrypt dan sesi memakai JWT pada cookie HTTP-only.
- Query database menggunakan driver MySQL dan SQL berparameter.
- Mode API aktif hanya saat `VITE_API_BASE_URL` dikonfigurasi. Saat API aktif dan koneksi gagal, UI menampilkan error; tidak melakukan fallback tulis lokal otomatis.

**Arahan visual:** tampilkan tiga lapis frontend → API → database, lalu DEMO LocalStorage sebagai jalur alternatif yang diberi label jelas.

### Slide 6 — Analisis Kebutuhan Sistem

| Fungsional | Nonfungsional |
|---|---|
| Publik memilih masakan, menjalankan kalkulasi, melihat ranking dan alasan. | Validasi input di server; pesan error tidak membocorkan stack trace/secret. |
| Publik menyimpan/membuka riwayat anonim; riwayat membawa snapshot parameter. | Hak admin diperiksa di backend; UI route guard bukan pengganti otorisasi server. |
| Admin login/logout dan mengelola potongan, resep, kriteria, bobot, matriks. | Hash bcrypt, cookie HTTP-only, CORS/origin tepercaya, query berparameter. |
| Admin melihat dashboard, simulator, arsip, dan laporan siap cetak. | Transaksi untuk perubahan bobot/matriks dan penyimpanan hasil-snapshot. |
| Sistem menolak bobot/matriks invalid dan menghitung ulang SAW. | Presisi penuh internal; aplikasi dirancang responsif desktop/tablet/mobile. |

**Arahan visual:** dua kolom dengan ikon fungsi dan perisai keamanan. Jangan mengecilkan font tabel di bawah ukuran presentasi nyaman; jika perlu ubah menjadi dua kelompok kartu.

### Slide 7 — Use Case

**Aktor Pengguna publik**

- Membuka katalog masakan.
- Meminta rekomendasi SAW dan melihat skor/ranking/alasan.
- Menyimpan hasil dan membuka riwayat anonim.

**Aktor Admin**

- Login/logout.
- Mengelola data potongan dan masakan.
- Mengelola kriteria, bobot, dan nilai matriks.
- Menjalankan simulasi, memeriksa riwayat, menghapus arsip, dan mencetak laporan.

**Arahan diagram:** dua aktor di kiri, use case berbentuk oval di dalam batas “Sistem SPK Daging Sapi”. Hubungkan Pengguna ke kalkulasi/riwayat dan Admin ke use case administrasi. Tandai bahwa otorisasi admin ditegakkan server.

**Catatan presenter:** pendaftaran akun pengguna umum tidak termasuk baseline. Riwayat pada implementasi awal bersifat anonim.

### Slide 8 — Relasi Database

**Enam tabel inti:** `users`, `beef_cuts`, `recipes`, `criteria`, `decision_matrices`, `recommendation_histories`.

```mermaid
erDiagram
  USERS o|--o{ RECOMMENDATION_HISTORIES : memiliki
  RECIPES o|--o{ RECOMMENDATION_HISTORIES : konteks
  BEEF_CUTS ||--o{ DECISION_MATRICES : dinilai
  CRITERIA ||--o{ DECISION_MATRICES : menilai
```

- `decision_matrices` menghubungkan potongan dan kriteria; pasangan potongan-kriteria unik.
- `recommendation_histories` menyimpan hasil ringkas dan `snapshot_data` JSON agar parameter lama bisa dibuka kembali.
- `user_id` dan `recipe_id` pada arsip dapat kosong sesuai kebijakan FK; riwayat awal disimpan anonim.
- Skema menggunakan UUID `CHAR(36)`, `DECIMAL` untuk bobot/skor, foreign key, indeks, dan check constraint MySQL.

**Arahan visual:** tonjolkan tabel penghubung `decision_matrices` dan snapshot riwayat; beri legenda bahwa garis menunjukkan relasi FK, bukan alur proses.

### Slide 9 — Jumlah Modul

**Sistem didokumentasikan dalam 10 modul fungsional:**

1. Landing page / beranda
2. Pemilihan jenis masakan
3. Mesin perhitungan SAW
4. Hasil rekomendasi
5. Riwayat rekomendasi
6. Login dan autentikasi admin
7. Dashboard admin
8. Manajemen potongan daging dan masakan
9. Manajemen kriteria, bobot, dan matriks
10. Simulator perhitungan dan laporan

**Arahan visual:** buat grid 2×5 atau kelompokkan menjadi modul publik, inti SAW, dan administrasi. Jumlah modul mengacu pada `MODULE-DOCUMENTATION.md`; bukan jumlah tabel database atau jumlah halaman route.

### Slide 10 — Tampilan Inti Sistem

Sediakan placeholder untuk screenshot aplikasi asli:

1. **Beranda / katalog:** `[Sisipkan screenshot landing atau katalog resep]`
2. **Hasil rekomendasi:** `[Sisipkan screenshot kartu pemenang, skor, ranking, alasan]`
3. **Kriteria & matriks:** `[Sisipkan screenshot bobot total dan tabel penilaian]`
4. **Simulator SAW:** `[Sisipkan screenshot langkah normalisasi/pembobotan/ranking]`
5. **Riwayat / laporan:** `[Sisipkan screenshot snapshot atau pratinjau cetak]`

**Arahan visual:** layout 2×2 dengan satu gambar lebar, atau 5 tile kecil dengan crop konsisten. Ambil screenshot dari aplikasi yang berjalan; jangan meminta Claude menggambar UI seolah screenshot nyata. Masking data akun/URL sensitif jika ada.

**Catatan presenter:** gambar contoh black-box yang dilampirkan bukan screenshot aplikasi ini. Ambil screenshot setelah mode aplikasi dan data yang akan dipresentasikan ditetapkan.

### Slide 11 — Pengujian Sistem (Black-Box)

Gunakan susunan tabel yang mirip foto contoh: **No | Komponen yang diuji | Tampilan aplikasi | Aktivitas | Hasil yang diharapkan | Kesimpulan**.

| No | Komponen | Tampilan aplikasi | Aktivitas uji | Hasil yang diharapkan | Kesimpulan |
|---:|---|---|---|---|---|
| 1 | Login admin | `[Screenshot login]` | Login dengan kredensial yang salah | Login ditolak; pesan aman; halaman admin tidak terbuka | **Belum diuji** |
| 2 | Kalkulasi SAW | `[Screenshot pilih resep/hasil]` | Pilih resep valid lalu minta rekomendasi | Ranking, skor, dan alasan ditampilkan; input invalid ditolak | **Belum diuji black-box** |
| 3 | Bobot kriteria | `[Screenshot form bobot]` | Isi total bobot bukan 100%, lalu periksa status tombol Simpan | UI menahan simpan; API juga harus menolak batch invalid tanpa perubahan parsial | **Belum diuji black-box** |
| 4 | Matriks penilaian | `[Screenshot form/API matriks]` | Kirim skor 6 atau pasangan matriks yang tidak lengkap | API mengembalikan validasi gagal; tidak ada perubahan sebagian | **Belum diuji black-box** |
| 5 | Otorisasi admin | `[Screenshot respons/halaman]` | Akses endpoint mutasi tanpa sesi admin | Server mengembalikan 401/403; data tidak berubah | **Belum diuji live** |
| 6 | Riwayat & laporan | `[Screenshot detail/cetak]` | Simpan hasil, buka snapshot, lalu cetak laporan | Snapshot tetap sesuai hasil saat disimpan; laporan konsisten | **Belum diuji live** |

**Pisahkan hasil yang benar-benar sudah ada:** tes otomatis backend tercatat **8/8 lulus**, meliputi acuan SAW, rumus Benefit/Cost, nilai seragam, nol pada Cost, matriks/bobot invalid, tie-break, snapshot, dan escaping laporan. Build frontend serta pemeriksaan sintaks backend juga lulus pada verifikasi Fase 9. Ini **bukan** bukti bahwa semua skenario black-box di tabel sudah dijalankan.

**Arahan visual:** tabel putih dengan header charcoal/merah, garis tipis, dan slot screenshot kecil. Status “Belum diuji” jangan ditandai centang. Foto referensi hanya acuan susunan kolom.

### Slide 12 — Pengujian Kelayakan (SUS)

**System Usability Scale (SUS)** mengukur persepsi kegunaan melalui 10 pernyataan dengan skala 1–5 (sangat tidak setuju–sangat setuju). Berikan setelah responden mencoba tugas yang sama, misalnya mencari rekomendasi, memahami ranking/alasan, serta membuka riwayat.

| No. | Pernyataan (terjemahan kerja; sesuaikan dengan versi bahasa Indonesia yang disetujui) |
|---:|---|
| 1 | Saya ingin menggunakan sistem ini kembali. |
| 2 | Saya merasa sistem ini terlalu rumit. |
| 3 | Saya merasa sistem ini mudah digunakan. |
| 4 | Saya memerlukan bantuan teknis untuk menggunakan sistem ini. |
| 5 | Saya merasa fungsi-fungsi dalam sistem ini terintegrasi dengan baik. |
| 6 | Saya menemukan banyak ketidakkonsistenan dalam sistem ini. |
| 7 | Saya membayangkan kebanyakan orang akan cepat mempelajari sistem ini. |
| 8 | Saya merasa sistem ini sulit/berbelit untuk digunakan. |
| 9 | Saya merasa percaya diri saat menggunakan sistem ini. |
| 10 | Saya perlu mempelajari banyak hal terlebih dahulu sebelum dapat menggunakan sistem ini. |

**Skoring per responden:** item ganjil = jawaban − 1; item genap = 5 − jawaban; jumlah kontribusi × 2,5 = skor 0–100. Hitung rerata seluruh responden dan laporkan jumlah/karakteristik responden serta konteks tugas.

- Jumlah responden: **[isi setelah studi]**
- Skor SUS rata-rata: **[isi setelah kuesioner terkumpul]**
- Interpretasi dan temuan: **[isi setelah analisis]**

**Status saat ini: SUS belum dilakukan; belum ada skor kelayakan.** Nilai 68 kadang digunakan sebagai benchmark rata-rata lintas sistem, bukan persentase, nilai kelulusan universal, atau pengganti analisis responden.

**Arahan visual:** dua kolom berisi 10 pertanyaan; formula dalam kotak aksen. Tandai semua placeholder hasil sebagai “Belum diukur”.

---

## Referensi materi

- PRD dan rencana frontend: `PRD.md`, `IMPLEMENTATION_PLAN.md`, `UI-GUIDELINE.md`.
- Sumber fakta teknis dan 10 modul: `MODULE-DOCUMENTATION.md`, `frontend/src/services/storageAdapter.js`, `frontend/src/utils/sawEngine.js`, `backend/src/`, `backend/database/migrations/001_initial_schema.up.sql`, dan `backend/test/`.
- Brooke, J. (1996), *SUS: A Quick and Dirty Usability Scale* — [salinan artikel/pedoman SUS](https://germanupa.de/sites/default/files/2021-12/brooke1996sus.pdf).
- Contoh benchmark SUS lintas aplikasi kesehatan digital, bukan target wajib proyek ini — [JMIR mHealth and uHealth (2022)](https://mhealth.jmir.org/2022/8/E37290/).

## Checklist sebelum dibuat PPT final

- Ganti placeholder nama presenter, institusi, pembimbing, dan tanggal.
- Ambil screenshot asli dari build yang akan dipresentasikan.
- Konfirmasi lingkungan yang digunakan: DEMO LocalStorage atau backend API. Jangan mencampur label/screenshot dari dua mode.
- Jika ingin menampilkan status black-box sebagai valid/tidak valid, jalankan setiap skenario dan simpan bukti screenshot/log.
- Lakukan SUS dengan responden sasaran dan isi skor dari data kuesioner asli; jelaskan jumlah responden dan keterbatasannya.
- Verifikasi bahwa istilah/kriteria/bobot dan status implementasi di slide sesuai versi aplikasi yang benar-benar diuji.
