# Dokumentasi Modul

Dokumentasi ini mengikuti implementasi repo sekarang. Frontend memakai backend API saja dan database tidak diisi dengan data contoh.

| Modul | Peran |
|---|---|
| Beranda dan katalog masakan | Menampilkan data yang tersedia dari backend; keadaan kosong ditampilkan saat belum ada data. |
| Autentikasi admin | Login/logout memakai sesi cookie HTTP-only yang dikelola backend. Akun admin pertama dibuat melalui CLI. |
| Dashboard | Ringkasan jumlah alternatif, masakan, kriteria, dan riwayat dari API. |
| Manajemen potongan dan masakan | CRUD terotorisasi melalui API. |
| Kriteria dan matriks | Pengelolaan benefit/cost, bobot tervalidasi, dan nilai keputusan. |
| Kalkulasi SAW | Meminta perhitungan server-side dan menampilkan ranking serta tahapan perhitungan. |
| Riwayat dan laporan | Membaca snapshot tersimpan agar hasil lama dapat ditinjau kembali. |

## Sumber data dan keadaan kosong

`frontend/src/services/storageAdapter.js` mengakses `/api/v1` dan menjaga cache selama aplikasi berjalan. Cache bukan penyimpanan permanen. Tanpa `VITE_API_BASE_URL` atau bila API gagal dihubungi, aplikasi menampilkan error; tidak ada akun atau data LocalStorage cadangan.

Migration MySQL membuat schema saja. Setelah migration dan admin disiapkan, data resmi proyek dimasukkan melalui panel admin. Test SAW memakai fixture terisolasi yang hanya hidup dalam test otomatis.

## Urutan pengisian data

Tambahkan alternatif daging dan resep, masukkan kriteria beserta bobot dengan total tepat 1, lalu lengkapi seluruh sel matriks sebelum menjalankan rekomendasi. Sel matriks baru sengaja dibiarkan kosong sampai admin memasukkan skor yang disetujui.
