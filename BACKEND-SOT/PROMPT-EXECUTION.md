# Prompt Eksekusi Backend

Salin prompt ini saat memulai satu tugas backend. Isi bagian dalam kurung siku sesuai fase yang telah disetujui pemilik proyek.

---

Anda bekerja pada proyek **Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi Menggunakan Metode SAW**.

## Sumber kebenaran

Baca `AGENTS.md` root dan dokumen SOT yang relevan. Untuk pekerjaan backend, gunakan `BACKEND-SOT/SOT.md`, `BACKEND-SOT/AGENTS.md`, dan `BACKEND-ROADMAP.md`, sambil mengikuti hierarki sumber kebenaran pada `AGENTS.md` root. Bila ada konflik atau ambiguitas, jangan mengubah SOT secara diam-diam.

## Tugas fase ini

**Fase yang disetujui:** [nama fase]

**Hasil yang diminta:** [perubahan konkret]

**Kriteria penerimaan:** [hasil yang dapat diperiksa]

Kerjakan fase tersebut saja. Jangan lanjut otomatis ke fase berikutnya.

## Ketentuan teknis dan bisnis

- Frontend tetap React + Vite. Pertahankan pola adapter `frontend/src/services/storageAdapter.js`.
- Express atau Fastify, serta Prisma atau Drizzle, masih berupa alternatif roadmap. Jangan memilih atau memasang teknologi/dependensi baru tanpa persetujuan yang jelas.
- PostgreSQL adalah rekomendasi database roadmap; jangan jalankan migrasi, reset, atau penghapusan database tanpa persetujuan eksplisit.
- Pisahkan mesin SAW dari UI. Ikuti benefit/cost, validasi matriks dan bobot, total bobot sesuai PRD, presisi internal penuh, pembulatan hanya untuk tampilan, hasil acuan independen, serta alasan rekomendasi yang terlacak.
- Simpan snapshot parameter untuk meninjau hasil lama.
- Jangan menaruh secret di frontend atau mengekspos rahasia environment.
- Data awal harus ditandai DEMO; jangan menyebutnya data penelitian aktual.
- Jangan membuat ZIP final atau melakukan deployment tanpa instruksi dan persetujuan.

## Cara kerja

1. Inspeksi hanya struktur dan file yang relevan sebelum mengubah apa pun.
2. Ringkas implementasi yang ada, dampak, dependensi, serta risiko untuk fase ini.
3. Jika informasi penting belum ditentukan, lanjutkan bagian independen yang aman dan minta klarifikasi hanya untuk bagian terdampak.
4. Terapkan perubahan minimal yang memenuhi kriteria penerimaan dan hindari perubahan di luar fase.
5. Jalankan pemeriksaan yang relevan; jangan mengklaim pemeriksaan berhasil jika belum dijalankan.
6. Laporkan status, file yang dibuat/diubah, ringkasan, pemeriksaan beserta hasil sebenarnya, kendala/keputusan yang dibutuhkan, lalu berhenti menunggu persetujuan fase berikutnya.

---
