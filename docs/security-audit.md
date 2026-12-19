# Studi Kasus 3 - Dependensi Usang dan Rentan

## Klasifikasi awal
Isi dari hasil `npm audit` di komputermu sendiri.

| Paket | Severity | Direct/Transitive | Ada fix non-breaking? |
|-------|----------|-------------------|-----------------------|
| ISI | ISI | ISI | ISI |

## Rencana perbaikan bertahap
1. Buat branch terpisah, mis. `fix/audit-dependencies`.
2. Jalankan `npm audit fix` (non-breaking) lalu tes.
3. Untuk breaking change, baca changelog, sesuaikan kode, tes menyeluruh.
4. Aktifkan Dependabot (`.github/dependabot.yml`, jadwal bulanan).
5. Catat di PR atau CHANGELOG.

## Hasil akhir
`npm audit`: ISI_HASIL (target: 0 vulnerabilities)
