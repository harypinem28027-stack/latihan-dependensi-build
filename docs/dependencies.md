# Studi Kasus 1 - Dependency Hell

## Konflik
Service A memakai Express 4.22.3 dan Service B memakai Express 5.3.0.
Express 5 membawa perubahan besar (breaking change) sehingga keduanya tidak
bisa dipaksa berbagi satu versi.

Cek versi di tiap service:

```bash
cd examples/service-a && npm ls express
cd ../service-b && npm ls express
```

## Strategi yang dipilih: isolasi container
Setiap service punya `package.json`, `package-lock.json`, `node_modules`, dan
`Dockerfile` sendiri. Keduanya dijalankan lewat `compose.example.yaml` pada
port 3001 dan 3002.

## Trade-off
| Strategi | Kelebihan | Kekurangan |
|----------|-----------|------------|
| Isolasi container (dipakai) | Tidak ada konflik, upgrade per service | Image lebih banyak, ukuran total lebih besar |
| Monorepo workspaces | Satu repo, dependency bisa di-hoist | Constraint versi tetap bisa bentrok |
| Resolutions/BOM | Satu runtime | Berisiko merusak salah satu service |
