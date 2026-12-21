# API Specification — Backend SPK Daging Sapi

**Versi:** 1.0 (kontrak awal)  
**Base path:** `/api/v1`  
**Transport:** HTTPS di deployment; JSON UTF-8  
**Stack server:** Express.js + MySQL driver, tanpa ORM
**Storage baseline:** MySQL 8.0.16+, UUID `CHAR(36)`, bobot/skor `DECIMAL`, snapshot JSON

Payload yang tidak dirinci di roadmap ditetapkan di sini sebagai kontrak awal dan dapat direvisi melalui persetujuan pemilik proyek.

## Format respons

Sukses:

```json
{"success":true,"message":"Data berhasil diambil.","data":{}}
```

Error:

```json
{"success":false,"message":"Validasi gagal.","errors":[{"field":"weight","message":"Nilai tidak valid."}]}
```

Gunakan status HTTP semantik: `200` baca/ubah, `201` buat, `204` hapus tanpa body bila dipilih konsisten, `400` format/query invalid, `401` belum login, `403` bukan admin, `404` tidak ada, `409` konflik unik/constraint, `422` aturan bisnis gagal, `500` error tak terduga. Jangan mengirim stack trace atau detail secret.

Semua query memakai parameter binding/prepared statements. Seluruh endpoint mutasi yang ditandai Admin membutuhkan sesi admin.

Origin browser yang diizinkan dikonfigurasi tepat melalui `FRONTEND_ORIGIN`. Operasi mutasi menolak request tanpa origin cocok. Browser harus mengirim cookie dengan credentials. `COOKIE_SAME_SITE` default `Lax`; konfigurasi `None` hanya diizinkan pada production HTTPS.

## Auth — `/auth`

### `POST /auth/login` (publik, wajib `Origin` tepercaya)

Request: `{ "username": "admin", "password": "..." }`  
Sukses `200`, menetapkan cookie JWT HTTP-only, SameSite sesuai konfigurasi, dan Secure di production; body berisi `{user:{id,username,fullName,role}}`. Kredensial salah `401` dengan pesan generik. Tidak ada endpoint registrasi admin; akun awal dibuat melalui perintah CLI lokal.

### `POST /auth/logout` (sesi)

Menghapus cookie sesi dan mengembalikan `200` sukses. Operasi idempoten.

### `GET /auth/me` (sesi)

Mengembalikan identitas sesi; `401` jika tidak ada/sesi tidak sah.

## Potongan — `/cuts`

- `GET /cuts` publik: daftar aktif secara default; query opsional `active=true|false`, `page`, `limit`, `search`.
- `GET /cuts/:id` publik: detail.
- `POST /cuts` Admin: `{code,name,texture,fatLevel,characteristics,bestUses,isActive?}`; sukses `201`.
- `PUT /cuts/:id` Admin: field yang dapat diubah; sukses `200`.
- `DELETE /cuts/:id` Admin: hapus/arsip sesuai kebijakan riwayat; sukses `204`. Jangan menghapus referensi historis.

## Masakan — `/recipes`

- `GET /recipes` publik: `page`, `limit`, `search` opsional.
- `GET /recipes/:id` publik.
- `POST /recipes` Admin: `{name,description,cookingMethod,recommendedCutHint,iconType?}`; `201`.
- `PUT /recipes/:id` Admin; `200`.
- `DELETE /recipes/:id` Admin; `204`, dengan perlindungan terhadap arsip yang dirujuk.

## Kriteria dan bobot — `/criteria`

- `GET /criteria` publik: daftar `{id,code,name,attribute,weight,scale,description}`.
- `POST /criteria` Admin: `{code,name,attribute,weight,scale,description,weights:[{criterionId,weight},...]}`. `weights` memuat semua kriteria aktif yang sudah ada; bobot baru ditambah ke total dalam satu transaksi sehingga hasil akhirnya tepat 1.0000.
- `PUT /criteria/weights` Admin: `{weights:[{criterionId,weight},...]}`. Harus memuat setiap kriteria aktif tepat satu kali; setiap bobot `>0` dan `<=1`; jumlah tepat 1.00 pada presisi yang disepakati. Validasi seluruh batch sebelum transaksi; gagal `422` tanpa perubahan parsial.
- `PUT /criteria/:id` Admin: mengganti metadata `{code,name,attribute,scale,description}`. Bobot diubah terpisah melalui `/weights`; snapshot lama tidak berubah.
- `DELETE /criteria/:id` Admin: body `{weights:[{criterionId,weight},...]}` berisi seluruh bobot kriteria aktif yang tersisa dan berjumlah `1.0000`. Penghapusan serta penetapan ulang bobot berlangsung atomik; kriteria aktif terakhir tidak dapat dihapus.

## Matriks — `/matrix`

- `GET /matrix` publik: daftar skor dengan opsi filter `cutId`, `criterionId`, pagination bila diperlukan.
- `PUT /matrix` Admin: `{scores:[{beefCutId,criterionId,score},...]}`. Baseline mewajibkan tepat satu nilai 1–5 (maksimal dua desimal) untuk setiap pasangan potongan dan kriteria aktif. Tolak duplikasi, pasangan tak dikenal, nilai hilang, atau batch tidak lengkap. Simpan batch atomik.

## Kalkulasi SAW — `/saw`

### `POST /saw/calculate` (publik)

Request: `{ "recipeId":"<id>" }`.

Backend memuat alternatif aktif, seluruh kriteria/bobot aktif, serta matriks yang konsisten; memvalidasi data; menghitung dengan presisi penuh; mengurutkan menurun memakai aturan seri terdokumentasi.

Respons `200` data meliputi `recipe`, `criteria`, ranking alternatif dengan nilai asal/normalisasi/terbobot, `rawMatrix`, `normalizedMatrix`, `weightedMatrix`, extrema, skor preferensi, dan `justification` yang merujuk kriteria/nilai. Hasil ini adalah model penilaian, bukan jaminan masakan. Jika input matriks/bobot tidak valid, gagal `422`; jangan keluarkan ranking parsial seolah valid.

## Riwayat — `/history`

- `GET /history` publik: `page` (default 1), `limit` (default 20, maksimum 100), `search`, `recipeId`, `from`, `to`; hanya menampilkan riwayat anonim (`user_id IS NULL`) dan hasil memuat ringkasan serta pagination.
- `GET /history/:id` publik: hanya snapshot anonim; mengembalikan data tersimpan tanpa menghitung ulang.
- `POST /history` publik dengan `Origin` tepercaya: request hanya `{recipeId}`. Server menghitung ulang dari data tersimpan lalu menulis ringkasan dan snapshot lengkap dalam satu transaksi; nilai/skor kiriman klien ditolak. Dibatasi 20 permintaan per IP per jam. Respons `201`.
- `DELETE /history/:id` Admin: menghapus satu arsip, `204`.
- `DELETE /history` Admin: menghapus semua arsip, `200` dengan jumlah data yang dihapus.

Snapshot mencatat versi skema, timestamp kalkulasi, resep, kriteria/bobot, semua alternatif/ranking, matriks mentah, extrema, matriks normalisasi/terbobot, kontribusi, alasan, dan aturan seri. Pembukaan riwayat membaca snapshot, bukan menghitung ulang dengan master data terkini. Penyimpanan awal anonim menggunakan `user_id = NULL`; akun pengguna dan riwayat personal belum termasuk baseline.

## Laporan siap cetak — `/reports/:id/print`

`GET /reports/:id/print` Admin/sesi menghasilkan dokumen HTML mandiri dari snapshot arsip, `200` dengan `Content-Type: text/html; charset=utf-8`. Dokumen ditata untuk cetak A4 landscape dan dapat dicetak/disimpan sebagai PDF melalui browser. Endpoint hanya memakai snapshot tersimpan, meng-escape seluruh teks snapshot, dan tidak memerlukan renderer server atau dependensi tambahan.

## Validasi umum

- ID berupa UUID string `CHAR(36)`; parameter tidak boleh menjadi SQL fragment.
- `page` dan `limit` integer positif; batas maksimum `limit` server-side.
- Tolak body invalid, field tak dikenal yang berisiko, nilai numerik nonfinite, dan enum selain Benefit/Cost.
- Cookie/auth wajib memiliki kebijakan CORS, SameSite, Secure, dan CSRF sesuai origin deployment.
- Response list dapat menggunakan `{items,pagination:{page,limit,total,totalPages}}` dalam `data`.
