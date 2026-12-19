# Latihan Dependensi dan Build

Repository latihan Pertemuan 13 (Standar Pengelolaan Dependensi dan Build)
oleh **Harry Emerson Pinem (E41250009)**.

## Menjalankan

```bash
nvm use            # membaca .nvmrc (Node 20.11.1)
npm ci             # install bersih sesuai lockfile
npm run build      # cek syntax
npm test
npm start          # http://localhost:3000
```

## Docker

```bash
docker build -t latihan-app:1.0.0 .
docker run -d -p 3000:3000 --name latihan latihan-app:1.0.0
curl http://localhost:3000
docker stop latihan && docker rm latihan
```

## Struktur

- `package.json` dan `package-lock.json`: manifest dan lockfile (versi exact)
- `.nvmrc`: versi Node yang dipin, dibaca CI
- `Dockerfile`: multi-stage dengan `npm ci --omit=dev`
- `.github/workflows/ci.yml`: 4 job (build, test, security-audit, docker-build)
- `examples/service-a`, `examples/service-b`: studi kasus dependency hell
- `docs/`: keputusan dependensi, reproducibility, security audit
- `reports/LAPORAN.md`: laporan praktikum
