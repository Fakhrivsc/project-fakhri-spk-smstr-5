# SOT Backend & Database

**Status:** Draft turunan dari `BACKEND-ROADMAP.md`; pilihan teknologi yang ditulis sebagai alternatif belum menjadi keputusan final.

## Tujuan dan ruang lingkup

Dokumen ini menjadi sumber kebenaran backend untuk pengembangan API dan database tahap UAS pada Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi Menggunakan Metode SAW. Implementasi frontend saat ini tetap React + Vite.

Ruang lingkup rancangan mencakup arsitektur backend, skema relasional, kontrak REST API, autentikasi, riwayat perhitungan, laporan PDF, dan strategi migrasi lewat `frontend/src/services/storageAdapter.js`.

## Keputusan dan hal yang belum diputuskan

- Database yang direkomendasikan: PostgreSQL.
- Alternatif runtime/framework: Node.js v20+ LTS dengan Express.js atau Fastify. Pilihan final belum ditetapkan.
- Alternatif akses data: Prisma ORM atau Drizzle ORM. Pilihan final belum ditetapkan.
- Rancangan autentikasi: JWT melalui HTTP-only cookie dan hash kata sandi bcrypt.
- Validasi request disebut menggunakan Zod dalam diagram roadmap; statusnya rancangan dan belum mengunci dependensi.
- Komunikasi klien-server menggunakan REST API dengan JSON.

Jangan mengubah rekomendasi menjadi keputusan final atau menambah teknologi/dependensi tanpa persetujuan pemilik proyek. Sebelum implementasi, konfirmasikan pilihan framework dan ORM serta rincian yang belum ditentukan.

## Model data yang dirancang

Skema konseptual terdiri dari:

1. `users`: akun, hash kata sandi, nama, dan role.
2. `beef_cuts`: kode, nama, karakteristik, penggunaan terbaik, dan status aktif potongan.
3. `recipes`: jenis olahan, metode masak, petunjuk potongan, dan ikon.
4. `criteria`: kode, nama, atribut Benefit/Cost, bobot, skala, dan deskripsi.
5. `decision_matrices`: skor setiap pasangan potongan-kriteria dengan batas nilai 1–5 dan pasangan unik.
6. `recommendation_histories`: identitas masakan dan hasil teratas serta `snapshot_data` JSONB untuk menyimpan konteks kriteria, bobot, dan ranking saat kalkulasi.

Detail kolom, constraint, relasi, dan SQL awal mengikuti bagian 2 `BACKEND-ROADMAP.md`. Skema itu adalah rancangan, bukan izin untuk menjalankan migrasi atau menghapus/mengubah database.

## Kontrak REST API rancangan

Bentuk respons standar:

```json
{
  "success": true,
  "message": "Data berhasil diambil.",
  "data": {}
}
```

Endpoint yang direncanakan:

- Auth `/api/v1/auth`: `POST /login`, `POST /logout`, `GET /me`.
- Potongan `/api/v1/cuts`: `GET`, `POST`, `PUT /:id`, `DELETE /:id`.
- Resep `/api/v1/recipes`: `GET`, `POST`, `PUT /:id`, `DELETE /:id`.
- Kriteria `/api/v1/criteria`: `GET`, `PUT /weights` dengan validasi total bobot 100%.
- Matriks `/api/v1/matrix`: `GET`, `PUT` untuk pembaruan nilai.
- SAW `/api/v1/saw`: `POST /calculate` berdasarkan ID resep, menghasilkan ranking dan alasan yang dapat ditelusuri.
- Riwayat `/api/v1/history`: `GET` dengan pagination dan pencarian, `POST`, `DELETE /:id` (Admin).
- Laporan `/api/v1/reports/:id/pdf`: menghasilkan laporan PDF formal.

Rincian format payload, status HTTP, pagination, validasi, otorisasi setiap aksi, serta penanganan error belum didefinisikan lengkap di roadmap. Tetapkan dan tinjau kontrak tersebut sebelum implementasi endpoint.

## Integritas perhitungan SAW

Mesin SAW harus terpisah dari UI. Terapkan normalisasi Benefit/Cost, validasi bobot dan matriks sesuai PRD, presisi penuh untuk komputasi, serta pembulatan hanya saat ditampilkan. Hasil dan alasan rekomendasi harus dapat ditelusuri ke kriteria dan data. Simpan snapshot parameter untuk meninjau hasil lama; jangan mengubah acuan independen demi menutupi perbedaan.

## Migrasi frontend

Roadmap mengusulkan migrasi bertahap melalui `frontend/src/services/storageAdapter.js`: adapter beralih dari `localStorage` ke HTTP API, dengan fallback offline ke data lokal. Komponen UI diharapkan tetap memakai kontrak adapter yang sama.

Perilaku fallback, sinkronisasi data, dan penanganan konflik belum dirinci. Jangan mengklaim integrasi mulus atau melakukan migrasi sebelum perilaku ini ditetapkan dan diuji.

## Aturan perubahan

Urutan sumber kebenaran proyek tetap mengikuti `AGENTS.md`: instruksi terbaru pemilik, `PRD.md`, `UI-GUIDELINE.md`, `IMPLEMENTATION_PLAN.md`, lalu `AGENTS.md`. Dokumen ini merinci rancangan backend, dan tidak mengesampingkan SOT yang lebih tinggi. Jika rancangan bertentangan atau ambigu, hentikan bagian terdampak dan minta klarifikasi; jangan diam-diam mengubah SOT.

Kerjakan satu fase yang telah disetujui, lakukan pemeriksaan relevan, laporkan hasil sebenarnya dan kendala, lalu berhenti menunggu persetujuan fase berikutnya. Jangan membuat ZIP final atau deployment tanpa instruksi dan persetujuan.
