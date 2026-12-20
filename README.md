# Latihan Dependensi dan Build

Repository latihan Pertemuan 13 (Standar Pengelolaan Dependensi dan Build)
oleh **Harry Emerson Pinem (E41250009)**.

## Alur pengerjaan

1. Ekstrak, masuk ke folder, lalu pasang dependency:
   ```bash
   nvm use            # membaca .nvmrc (Node 20.11.1), lewati jika nvm tidak ada
   npm ci
   npm run build && npm test
   ```
2. Jalankan semua latihan dan kumpulkan keluaran aslinya (butuh internet):
   ```bash
   bash scripts/kumpulkan-bukti.sh
   ```
   Hasilnya tersimpan di folder `bukti/` (versi tool, checksum, audit, dll).
3. Susun laporan dari bukti tersebut:
   ```bash
   node scripts/buat-laporan.js
   ```
   Ini membuat `reports/LAPORAN.md`, `docs/reproducibility.md`, dan `docs/security-audit.md`.
4. Push ke GitHub (cek `git remote -v` dulu), buat PR untuk Latihan 6
   (syntax error sengaja, CI merah, perbaiki, CI hijau, merge), aktifkan branch
   protection, lalu isi bagian `ISI_...` di `reports/LAPORAN.md` dengan link
   PR/Actions dan screenshot milikmu.

## Docker

```bash
docker build -t latihan-app:1.0.0 .
docker run -d -p 3000:3000 --name latihan latihan-app:1.0.0
curl http://localhost:3000
docker stop latihan && docker rm latihan
```

## Struktur

- `package.json`, `package-lock.json`: manifest dan lockfile (versi exact)
- `.nvmrc`: versi Node yang dipin, dibaca CI
- `Dockerfile`: multi-stage dengan `npm ci --omit=dev`
- `.github/workflows/ci.yml`: 4 job (build, test, security-audit, docker-build)
- `examples/service-a`, `examples/service-b`: studi kasus dependency hell
- `scripts/`: pengumpul bukti, pembuat laporan, penghitung checksum
- `docs/`, `reports/`: dokumentasi dan laporan
