# Studi Kasus 2 - Build Tidak Reproducible

## Diagnosis 5 langkah
| No | Pemeriksaan | Perintah | Hasil |
|----|-------------|----------|-------|
| 1 | Lockfile di-commit? | `git ls-files \| grep lock` | ISI_HASIL |
| 2 | Perintah install di CI | lihat `.github/workflows/ci.yml` | ISI_HASIL |
| 3 | Versi Node dipin? | `cat .nvmrc` | ISI_HASIL |
| 4 | Cache berbasis lockfile? | `setup-node` dengan `cache: npm` | ISI_HASIL |
| 5 | Environment variable | `PORT`, `NODE_ENV` | ISI_HASIL |

## Perbaikan standar
Commit lockfile, ganti ke `npm ci`, tambah `.nvmrc` dan `node-version-file`
di CI, dan cache memakai lockfile.

## Bukti checksum
Hasil Latihan 2 (isi dari hasil komputermu sendiri):

| Perintah | SHA-256 manifest |
|----------|------------------|
| npm ci pertama | ISI_HASH |
| npm ci kedua | ISI_HASH |
| npm install | ISI_HASH |
