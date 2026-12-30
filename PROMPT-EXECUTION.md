# Prompt Eksekusi Proyek

Ikuti root `AGENTS.md` dan dokumen aktif: `PRD.md`, `UI-GUIDELINE.md`, `IMPLEMENTATION_PLAN.md`, serta `sot_backend/SOT.md` dan dokumen di `sot_backend/docs/`.

- Frontend React + Vite; backend Express.js + MySQL via `mysql2`, tanpa ORM.
- Frontend memakai backend API sebagai satu-satunya sumber data. Tidak ada akun, seed data, atau fallback LocalStorage.
- Database dimulai kosong; jangan mengarang data, bobot, skor, hasil, screenshot, maupun hasil SUS.
- Jangan menjalankan migration destruktif, menghapus database, atau menyentuh deployment eksternal tanpa instruksi pemilik proyek.
- Periksa file relevan dulu, kerjakan ruang lingkup yang diminta, jalankan build/check/test relevan, dan laporkan hasil aktual serta batas verifikasinya.
