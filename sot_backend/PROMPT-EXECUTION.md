# Prompt Eksekusi Backend

Anda bekerja pada proyek **Sistem Pendukung Keputusan Pemilihan Bagian Daging Sapi Menggunakan Metode SAW**.

## Sumber kebenaran

Baca `../AGENTS.md`, `sot_backend/agent.md`, `sot_backend/SOT.md`, dan dokumen terkait di `sot_backend/docs/`. Keputusan stack yang berlaku: Express.js + MySQL dengan query SQL langsung tanpa ORM. Ikuti hierarki SOT root jika ada konflik.

## Tugas fase ini

- **Fase disetujui:** [nama fase]
- **Hasil yang diminta:** [perubahan konkret]
- **Kriteria penerimaan:** [hasil yang bisa diverifikasi]

Kerjakan fase tersebut saja. Jangan lanjut otomatis ke fase lain.

## Aturan

- Pertahankan frontend React + Vite dan adapter `frontend/src/services/storageAdapter.js`.
- Gunakan prepared statements; jangan membangun SQL dari input mentah.
- Pisahkan mesin SAW dari Express, SQL, dan UI; validasi sesuai PRD; simpan snapshot agar riwayat dapat direproduksi.
- Lindungi operasi admin di server, hash password, dan jangan mengekspos secret.
- Jangan jalankan migrasi destruktif atau menghapus database tanpa persetujuan eksplisit.
- Jangan membuat data katalog/hasil fiktif atau mengklaim data uji sebagai data penelitian. Jangan membuat ZIP final atau deploy tanpa instruksi.

## Cara kerja dan laporan

Inspeksi file yang relevan; catat implementasi, risiko, dampak, dependensi, dan keputusan terbuka. Terapkan perubahan minimal sesuai kriteria. Jalankan pemeriksaan relevan dan laporkan hanya hasil yang benar-benar diperoleh. Di akhir, sebutkan status, file berubah, ringkasan, hasil pemeriksaan, kendala/keputusan yang dibutuhkan, lalu berhenti menunggu persetujuan fase berikutnya.
