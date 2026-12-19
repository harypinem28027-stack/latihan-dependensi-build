# Laporan: Pengelolaan Dependensi dan Build

Nama: Harry Emerson Pinem | NIM: E41250009
Repository: ISI_LINK_REPO

## 1. Tujuan
Melatih pengelolaan manifest dan lockfile npm, reproducible install, pin versi,
audit keamanan, Docker multi-stage, dan CI/CD.

## 2. Environment
- OS: ISI
- Node: ISI (output `node -v`)
- npm: ISI (output `npm -v`)
- Docker: ISI (output `docker -v`, atau tulis tidak tersedia)
- Git: ISI

## 3. Langkah dan Hasil

### Latihan 1 - Manifest dan Lockfile
- Direct dependency di `package.json`: ISI
- Jumlah entri `npm ls --all --parseable | wc -l`: ISI
- Output `grep -A3 '"node_modules/express"' package-lock.json`: ISI

Refleksi:
1. Manifest hanya mengunci direct dependency, sedangkan versi transitif tetap
   bisa berubah antar waktu. Lockfile mengunci seluruh graph.
2. Jika lockfile dihapus lalu `npm install`, graph disusun ulang dari registry
   sehingga versi transitif bisa berubah.

### Latihan 2 - npm ci vs npm install
Isi tabel checksum dari hasil komputermu (lihat `docs/reproducibility.md`).

Refleksi: ISI (kapan `npm install` masih boleh dipakai, mengapa `npm ci`
lebih cepat dan cocok untuk CI).

### Latihan 3 - Pin Versi vs Range
- Versi terpasang dengan `^4.18.2`: ISI
- Versi terpasang dengan exact `4.18.2`: ISI

Refleksi: ISI (library vs aplikasi, risiko `latest`).

### Latihan 4 - Audit Keamanan
- Output `npm audit` sebelum perbaikan: ISI
- Perintah perbaikan yang dipakai dan alasannya: ISI
- Output `npm audit` sesudah perbaikan: ISI

Refleksi: ISI (high vs critical, risiko `--force`).

### Latihan 5 - Docker Multi-Stage
- Output `docker images latihan-app`: ISI (atau jelaskan jika Docker tidak tersedia)

Refleksi: ISI (mengapa multi-stage lebih kecil, mengapa `COPY package*.json`
sebelum `COPY . .`).

### Latihan 6 - GitHub Actions
- Link PR: ISI
- Link run yang gagal (syntax error sengaja): ISI
- Link run yang hijau: ISI

Refleksi: ISI (mengapa `security-audit` bergantung pada `build`, fungsi
`concurrency`).

## 4. Studi Kasus
Ringkas dan tautkan ke `docs/dependencies.md`, `docs/reproducibility.md`, dan
`docs/security-audit.md`.

## 5. Analisis
ISI: kaitkan hasil dengan prinsip lockfile, reproducible build, pin versi.

## 6. Kesimpulan dan Refleksi
ISI: apa yang dipelajari, kendala dan solusi.

## Lampiran
Screenshot asli dari layarmu sendiri: PR, Actions gagal dan hijau, branch protection.
