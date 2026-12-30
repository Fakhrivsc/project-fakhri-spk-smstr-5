# AGENTS — SOT Backend

## Sumber kebenaran

Ikuti `../AGENTS.md` (instruksi proyek root), `docs/prd.md`, `docs/implementation_plan.md`, `docs/API_SPECH.md`, dan `SOT.md`. Instruksi terbaru pemilik proyek bahwa backend memakai Express.js + MySQL tanpa ORM adalah keputusan teknologi yang berlaku. Jika sumber bertentangan atau kebutuhan penting tidak didefinisikan, hentikan bagian terdampak dan minta klarifikasi; jangan ubah SOT diam-diam.

## Kontrak kerja

- Kerjakan hanya fase yang secara eksplisit disetujui; persetujuan satu fase tidak berlaku untuk fase berikutnya.
- Backend Node.js + Express.js, database MySQL, query SQL langsung melalui driver; jangan menambahkan ORM.
- Pertahankan frontend React + Vite dan adapter yang ada.
- Gunakan prepared statements/parameter binding dan transaksi untuk operasi multi-row.
- Pisahkan mesin SAW dari route/controller dan akses data.
- Validasi matriks, Benefit/Cost, bobot total 1.00, kasus nol/seragam, seri, dan snapshot historis sesuai PRD.
- Hash password dengan bcrypt; rahasia hanya pada environment server; otorisasi admin harus diperiksa server-side.
- Jangan menjalankan migrasi destruktif, menghapus database, membuat ZIP final, atau deploy tanpa instruksi eksplisit.
- Jangan menyediakan seed/akun default atau fallback data lokal. Data harus diberikan/ditetapkan pemilik proyek dan ditinjau.

## Sebelum mengubah

Periksa hanya file dan dependensi yang relevan. Catat implementasi saat ini, risiko, migrasi, dan dependensi. Jangan menimpa file tanpa inspeksi. Jika detail keputusan terbuka (seperti format PDF, penyimpanan session secret, aturan fallback offline) tidak memengaruhi pekerjaan, lanjutkan bagian independen; jika memengaruhi, minta klarifikasi.

## Pengujian dan laporan

Jalankan pemeriksaan relevan untuk fase yang disetujui dan sebutkan hasil sesungguhnya. Untuk SAW gunakan hasil acuan independen; uji validasi dan otorisasi bila terkait. Laporan mencakup status, file, ringkasan perubahan, pengujian, kendala/keputusan, dan pernyataan berhenti menunggu persetujuan fase berikutnya.
