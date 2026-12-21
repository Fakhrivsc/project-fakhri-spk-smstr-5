# AGENTS — Backend SOT

## Konteks

Ikuti [SOT.md](SOT.md) dan `BACKEND-ROADMAP.md` bersama hierarki SOT proyek pada root `AGENTS.md`. Dokumen SOT backend diturunkan dari roadmap; ia tidak mengubah keputusan atau prioritas SOT root.

## Batasan kerja

- Jangan memperluas ruang lingkup atau melanjutkan ke fase lain tanpa persetujuan.
- Perlakukan Express/Fastify dan Prisma/Drizzle sebagai alternatif yang belum diputuskan.
- Pertahankan React + Vite pada frontend dan pola adapter yang sudah ada.
- Pisahkan mesin SAW dari UI; ikuti normalisasi, validasi, presisi, pembulatan tampilan, keterlacakan alasan, dan snapshot sesuai PRD.
- Validasi autentikasi dan otorisasi di server. Proteksi route browser bukan otorisasi server.
- Jangan menaruh secret di frontend atau mengekspos rahasia environment.
- Jangan menghapus, memigrasikan, atau mengubah database tanpa persetujuan eksplisit.
- Jangan menyajikan data DEMO sebagai data penelitian aktual.
- Jangan membuat ZIP final atau melakukan deployment tanpa instruksi dan persetujuan.

## Sebelum implementasi

1. Periksa file dan kode yang relevan; jangan membaca atau menimpa seluruh repository tanpa alasan.
2. Bandingkan kebutuhan dengan `PRD.md`, `IMPLEMENTATION_PLAN.md`, dan `BACKEND-SOT/SOT.md`.
3. Catat dependensi, dampak, keputusan yang belum tersedia, dan risiko migrasi.
4. Jika keputusan penting belum ada, kerjakan bagian independen yang tidak terdampak; minta klarifikasi untuk bagian yang terblokir.
5. Lakukan hanya fase yang telah disetujui.

## Validasi dan laporan

Jalankan pemeriksaan yang relevan dengan fase dan laporkan hasil sebenarnya. Jika implementasi SAW berubah, gunakan dataset serta hasil acuan independen dan uji validasi input. Jika autentikasi tersedia, uji hak akses; periksa responsivitas untuk perubahan UI. Jangan menyatakan tes berhasil jika tidak dijalankan.

Laporan harus menyebut status, file yang dibuat/diubah, ringkasan, pemeriksaan dan hasil, kendala/keputusan yang diperlukan, serta bahwa pekerjaan berhenti menunggu persetujuan fase berikutnya.
