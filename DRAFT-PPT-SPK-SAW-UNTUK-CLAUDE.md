# Draft PPT BeefChoice untuk Claude

Dokumen ini adalah naskah konten, bukan bukti pengujian atau hasil penelitian. Isi bagian bertanda **[ISI DARI PENELITIAN]** hanya setelah sumber data tersedia. Jangan membuat angka, ranking, hasil SUS, atau screenshot seolah berasal dari sistem nyata.

## Arah desain

- Rasio 16:9, tema hitam/putih dengan aksen merah lembut mengikuti `UI-GUIDELINE.md`.
- Gunakan diagram dan tangkapan layar aktual dari build yang terhubung ke backend.
- Jangan tampilkan data contoh, akun default, atau hasil fiktif.

## Susunan slide

### 1. Judul

**Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi untuk Pengolahan Masakan Menggunakan Metode SAW**
Nama: [ISI] · NIM: [ISI] · Program studi: [ISI] · Pembimbing: [ISI]

### 2. Latar belakang masalah

Pemilihan bagian daging perlu mempertimbangkan karakteristik bahan dan kebutuhan proses masak. Sistem ini dirancang untuk menyusun rekomendasi secara terukur dari kriteria, bobot, dan penilaian yang dikelola admin.

**Catatan presenter:** Tambahkan sumber pustaka atau temuan observasi yang benar-benar digunakan.

### 3. Rumusan masalah

1. Bagaimana merancang sistem untuk mengelola alternatif daging, masakan, kriteria, bobot, dan nilai?
2. Bagaimana menerapkan SAW untuk menghasilkan ranking yang dapat ditelusuri?
3. Bagaimana memeriksa fungsi serta kelayakan penggunaan sistem?

### 4. Batasan

- Sistem web dengan frontend React + Vite.
- Backend Express.js, database MySQL, query SQL langsung tanpa ORM.
- Metode keputusan yang digunakan adalah SAW.
- Hasil mengikuti data penelitian yang dimasukkan dan divalidasi; aplikasi tidak menyediakan dataset penelitian bawaan.
- Sistem tidak menjamin hasil masakan dan tidak menggantikan penilaian ahli.

### 5. Arsitektur

```text
Browser (React + Vite)
        │ HTTPS / REST JSON / cookie sesi
        ▼
Backend (Express.js, validasi, autentikasi, SAW)
        │ mysql2 / prepared SQL
        ▼
MySQL (katalog, kriteria, matriks, admin, snapshot riwayat)
```

**Arahan visual:** Tampilkan aliran request dan batas tanggung jawab tiap lapisan.

### 6. Analisis kebutuhan sistem

**Fungsional:** baca katalog; login/logout admin; CRUD alternatif dan masakan; kelola kriteria, bobot, dan matriks; validasi total bobot; hitung SAW; simpan/buka riwayat; buat laporan.

**Nonfungsional:** responsif; HTTPS di production; validasi server; prepared statements; autentikasi cookie aman; error/loading/empty state jelas; snapshot menjaga konteks hasil lama.

### 7. Use case

**Pengguna:** melihat katalog, memilih masakan, meminta rekomendasi, meninjau ranking.
**Admin:** login, mengelola alternatif/masakan/kriteria/bobot/matriks, meninjau riwayat, mencetak laporan.

**Arahan visual:** Gambar use case berdasarkan aktor dan route aktual; jangan masukkan fitur yang belum ada.

### 8. Relasi database

Entitas utama: `users`, `beef_cuts`, `recipes`, `criteria`, `decision_matrices`, `recommendation_histories`.

- Matriks menghubungkan potongan daging dan kriteria dengan batas unik per pasangan.
- Riwayat menyimpan snapshot parameter serta ranking agar hasil lama tetap dapat diperiksa.
- **[TAMBAHKAN ERD AKTUAL DARI MIGRATION]**

### 9. Jumlah modul

1. Katalog publik dan pilihan masakan
2. Autentikasi admin
3. Dashboard
4. Manajemen potongan daging
5. Manajemen masakan
6. Kriteria dan bobot
7. Matriks keputusan
8. Kalkulasi dan ranking SAW
9. Riwayat
10. Laporan

Jumlah ini adalah pemetaan area fitur, bukan klaim bahwa semua modul sudah lolos uji production.

### 10. Tampilan inti

Masukkan screenshot aktual dari: beranda/katalog, login, dashboard, form CRUD, kriteria dan matriks, hasil perhitungan, riwayat, laporan. Pastikan screenshot berasal dari backend yang berisi data proyek yang disetujui.

### 11. Pengujian sistem

Test otomatis repo saat ini mencakup validasi environment, snapshot, renderer laporan, dan SAW (benefit/cost, nilai seragam, nol pada cost, input hilang, bobot, dan seri). Pada pemeriksaan terakhir: backend **11 lulus, 0 gagal**, 5 skenario test SAW frontend lulus, pemeriksaan sintaks lulus, dan production build frontend lulus.

**Belum diuji:** CRUD dengan MySQL aktif, login production, URL publik, dan hasil SAW dengan dataset penelitian proyek. Masukkan tabel black-box hanya setelah tiap skenario benar-benar dijalankan; isi kolom aktual dan kesimpulan berdasarkan hasil.

### 12. Pengujian kelayakan (SUS)

Jangan menampilkan skor SUS sebelum survei dilakukan. Lengkapi metode, jumlah/responden yang sah, instrumen, perhitungan, dan hasil: **[ISI DARI HASIL SURVEI]**.

## Checklist sebelum membuat presentasi final

- Ganti semua bagian `[ISI ...]` dengan informasi yang memiliki sumber.
- Ambil ulang hasil build/test pada revisi yang akan dipresentasikan.
- Jangan mengklaim aplikasi live sebelum deployment URL benar-benar diuji.
- Jangan mengarang nilai kriteria, ranking, screenshot, atau skor SUS.
