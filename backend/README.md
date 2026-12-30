# Backend SPK Daging Sapi

Fondasi API Express.js menggunakan MySQL melalui driver `mysql2`; proyek ini tidak menggunakan ORM.

## Persiapan lokal

1. Gunakan Node.js 20.6 atau lebih baru.
2. Jalankan `npm install` dari folder `backend/`.
3. Salin `.env.example` menjadi `.env`, isi konfigurasi koneksi MySQL lokal, lalu buat secret acak untuk `JWT_SECRET` (contoh generator: `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`). Jangan commit `.env` atau memasukkan kredensial produksi.
4. Jalankan `npm run dev` dari folder ini.

Migration hanya membuat struktur tabel. Tidak ada katalog, kriteria, bobot, atau skor yang dimasukkan otomatis. Setelah membuat admin, masukkan data yang telah ditetapkan dan diverifikasi melalui halaman manajemen aplikasi.

Buat admin pertama dengan `npm run admin:create`. Perintah ini meminta username/nama secara interaktif dan kata sandi tanpa menampilkannya; tidak ada kredensial default atau endpoint pendaftaran admin.

`GET /api/v1/health` memeriksa bahwa proses server aktif. `GET /api/v1/health/ready` melakukan ping ke MySQL dan mengembalikan `503` jika database belum tersedia.

Hosting platform dapat menjalankan `npm start` tanpa file `.env`; atur variabel konfigurasi melalui environment variables layanan tersebut. Aktifkan `DB_SSL_ENABLED=true` bila provider MySQL mensyaratkan TLS, dan isi `DB_SSL_CA` hanya bila CA khusus diperlukan.

Server menyediakan login admin, identitas sesi, dan CRUD potongan daging/masakan. Skema migration tetap harus ditinjau dan diterapkan terpisah; jangan arahkan konfigurasi ke database produksi tanpa persetujuan.
