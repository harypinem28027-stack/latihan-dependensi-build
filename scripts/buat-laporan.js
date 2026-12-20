// Menyusun reports/LAPORAN.md dan docs/*.md dari keluaran asli di folder bukti/.
// Jalankan setelah:  bash scripts/kumpulkan-bukti.sh
const fs = require("fs");
const path = require("path");

const NAMA = "Harry Emerson Pinem";
const NIM = "E41250009";
const root = path.join(__dirname, "..");
const read = (f, fb = "") => {
  try { return fs.readFileSync(path.join(root, f), "utf8").trim(); } catch { return fb; }
};
const exists = (f) => fs.existsSync(path.join(root, f));
const fence = (s) => "```text\n" + s + "\n```";

if (!exists("bukti/00-environment.txt")) {
  console.error("Folder bukti/ belum ada. Jalankan dulu: bash scripts/kumpulkan-bukti.sh");
  process.exit(1);
}

// ---- data dari bukti
const env = read("bukti/00-environment.txt");
const grab = (key) => { const v = ((env.match(new RegExp("^" + key + ": (.*)$", "m")) || [, ""])[1] || "").trim(); return v || "Tidak tersedia di terminal ini"; };
const manifest = read("bukti/01-manifest-lockfile.txt");
const entri = (manifest.match(/ENTRI_GRAPH: (\d+)/) || [, "?"])[1];
const hashRows = read("bukti/02-checksum.txt").split("\n").map((l) => l.split("\t"));
const hashes = hashRows.map((r) => r[1]);
const sama = hashes.length === 3 && hashes.every((h) => h && h === hashes[0]);
const pin = Object.fromEntries(read("bukti/03-pin-vs-range.txt").split("\n").map((l) => { const p = l.split("\t"); return [p[0], { dep: p[1], ver: p[2] }]; }));
const counts = (f) => { try { return JSON.parse(read(f)).metadata.vulnerabilities; } catch { return null; } };
const sebelum = counts("bukti/04-audit-sebelum.json");
const sesudah = counts("bukti/04-audit-sesudah.json");
const fmt = (c) => c ? `${c.total} kerentanan: ${c.critical} critical, ${c.high} high, ${c.moderate} moderate, ${c.low} low` : "data tidak terbaca";
const docker = read("bukti/05-docker.txt");
const auditCuplikan = (t) => { const l = t.split("\n"); const sum = l.filter((x) => /vulnerabilit/.test(x)).pop() || ""; return l.slice(0, 12).join("\n") + "\n...\n" + sum; };
const dockerAda = !/tidak tersedia/i.test(docker);

// ---- verifikasi konfigurasi repo (nyata, dibaca dari berkas)
const ci = read(".github/workflows/ci.yml");
const nvmrc = read(".nvmrc");
const checks = [
  ["1", "Lockfile ada dan di-commit?", exists("package-lock.json") ? "Ada (package-lock.json)" : "TIDAK ADA", "Lockfile wajib ada dan masuk git"],
  ["2", "Perintah install di CI", /npm ci/.test(ci) ? "npm ci" : "bukan npm ci", "Gunakan npm ci"],
  ["3", "Versi Node dipin?", nvmrc ? `.nvmrc = ${nvmrc}; CI memakai ${/node-version-file/.test(ci) ? "node-version-file" : "versi lain"}` : "belum dipin", "Pin lewat .nvmrc"],
  ["4", "Cache berbasis lockfile?", /cache: npm/.test(ci) ? "Ya (setup-node cache: npm membaca lockfile)" : "Tidak", "Aktifkan cache npm"],
  ["5", "Environment variable", "PORT (default 3000) dan NODE_ENV; terdokumentasi di README dan Dockerfile", "Dokumentasikan semua env"],
];
const tabelCek = "| No | Pemeriksaan | Hasil | Standar |\n|----|-------------|-------|---------|\n" + checks.map((c) => `| ${c.join(" | ")} |`).join("\n");

// ---- docs
fs.writeFileSync(path.join(root, "docs/reproducibility.md"), `# Studi Kasus 2 - Build Tidak Reproducible

## Diagnosis 5 langkah (dibaca dari konfigurasi repo ini)

${tabelCek}

## Bukti checksum (hasil dari bukti/02-checksum.txt)

| Perintah | SHA-256 manifest node_modules |
|----------|-------------------------------|
${hashRows.map((r) => `| ${r[0]} | \`${r[1]}\` |`).join("\n")}

Hasil: ${sama ? "ketiga hash **identik**, artinya instalasi dari lockfile yang sama menghasilkan node_modules yang sama." : "hash **tidak identik**. Periksa penyebabnya (versi npm, lockfile berubah, atau paket dengan skrip instalasi)."}
`);
fs.writeFileSync(path.join(root, "docs/security-audit.md"), `# Studi Kasus 3 - Dependensi Usang dan Rentan

## Hasil audit
| Tahap | Ringkasan |
|-------|-----------|
| Sebelum (express 4.18.2 exact) | ${fmt(sebelum)} |
| Sesudah (express 4.22.3 exact) | ${fmt(sesudah)} |

Keluaran lengkap: \`bukti/04-audit-sebelum.txt\` dan \`bukti/04-audit-sesudah.txt\`.

## Rencana perbaikan bertahap
1. Kerjakan di branch terpisah, mis. \`fix/audit-dependencies\`.
2. Pindahkan ke versi aman yang masih di major yang sama, perbarui lockfile, jalankan tes.
3. Hindari \`npm audit fix --force\` karena dapat melompat ke major baru dan mengubah API.
4. Untuk breaking change: baca changelog, sesuaikan kode, tes menyeluruh.
5. Aktifkan Dependabot (\`.github/dependabot.yml\`, bulanan) agar pembaruan rutin.
6. Catat keputusan di PR atau CHANGELOG.
`);

// ---- laporan
const L = `# Laporan: Pengelolaan Dependensi dan Build

Nama: ${NAMA} | NIM: ${NIM}
Repository: ISI_LINK_REPO_KAMU

## 1. Tujuan
Melatih pengelolaan manifest dan lockfile npm, reproducible install, pin versi, audit keamanan, Docker multi-stage, dan CI/CD. Studi kasus membahas konflik versi, diagnosis build yang tidak reproducible, serta perbaikan dependency rentan.

## 2. Environment
| Komponen | Hasil |
|----------|-------|
| OS | ${grab("OS")} |
| Git | ${grab("Git")} |
| Node lokal | ${grab("Node")} |
| npm lokal | ${grab("npm")} |
| Docker CLI | ${grab("Docker")} |
| Node di GitHub Actions | ${nvmrc} (dari .nvmrc) |

${dockerAda ? "" : "Docker tidak tersedia di komputer ini, sehingga build image divalidasi pada runner GitHub Actions (job docker-build) dan saya tidak mengklaim telah menjalankan perintah Docker secara lokal.\n"}${grab("Node").startsWith("v" + nvmrc.split(".")[0] + ".") ? "" : `Versi Node lokal berbeda dari versi yang dipin (${nvmrc}); validasi pada versi yang dipin dikerjakan di GitHub Actions.\n`}
## 3. Langkah dan Hasil Latihan

### Latihan 1 - Manifest dan Lockfile
package.json mendeklarasikan satu direct dependency aplikasi, yaitu Express dengan versi exact 4.22.3. package-lock.json mencatat seluruh graph transitif: \`npm ls --all --parseable\` menampilkan ${entri} entri, jauh lebih banyak daripada satu direct dependency.

${fence(manifest.replace(/^ENTRI_GRAPH.*\n?/m, "").trim())}

**Refleksi**
1. Manifest hanya mengunci versi direct dependency (atau rentangnya). Dependency transitif tetap bisa terselesaikan ke versi berbeda pada waktu berbeda; lockfile yang mengunci seluruh graph.
2. Jika lockfile dihapus lalu \`npm install\`, npm menyusun ulang graph dari manifest dan registry sehingga versi transitif dapat berubah, memengaruhi hasil build maupun keamanan.

### Latihan 2 - npm ci vs npm install
Manifest checksum dibuat dari SHA-256 setiap file di node_modules (diurutkan berdasarkan path), lalu SHA-256 manifest dibandingkan (skrip: \`scripts/checksum.js\`).

| Perintah | SHA-256 manifest |
|----------|------------------|
${hashRows.map((r) => `| ${r[0]} | \`${r[1]}\` |`).join("\n")}

${sama ? "Hasil hash ketiganya identik." : "Hash tidak seluruhnya identik; penyebabnya diselidiki di bagian refleksi."} \`npm ci\` dipakai di CI dan Docker karena mensyaratkan lockfile yang cocok dengan manifest, menghapus node_modules yang ada, dan tidak mengubah manifest maupun lockfile, sehingga hasilnya dapat diprediksi dan lebih cepat. \`npm install\` tetap sesuai untuk menambah atau memperbarui dependency saat pengembangan, dengan catatan perubahan lockfile harus diperiksa dan di-commit.

### Latihan 3 - Pin Versi vs Range
| Skenario | Yang ditulis di package.json | Versi terpasang |
|----------|------------------------------|-----------------|
| Range | \`${(pin.range || {}).dep}\` | ${(pin.range || {}).ver} |
| Exact | \`${(pin.exact || {}).dep}\` | ${(pin.exact || {}).ver} |

Aplikasi akhir memakai versi exact 4.22.3 dengan lockfile yang mengunci seluruh graph. Range berguna untuk library karena menyatakan kompatibilitas dan menerima perbaikan sesuai SemVer. Untuk aplikasi, versi direct yang dipin beserta lockfile dan \`npm ci\` memberi kontrol lebih ketat. Menulis \`latest\` berisiko melompat ke major baru yang mengubah API. Range tidak otomatis membuat tiap instalasi berbeda selama lockfile dipakai; perbedaan muncul ketika lockfile dihapus atau diperbarui.

### Latihan 4 - Audit Keamanan
- Sebelum perbaikan (Express 4.18.2 exact): **${fmt(sebelum)}**
- Perbaikan: dependency dipindah secara eksplisit ke Express 4.22.3 (exact) yang masih berada di major 4, lockfile diperbarui, lalu audit diulang. \`--force\` tidak dipakai.
- Sesudah perbaikan: **${fmt(sesudah)}**

${fence(auditCuplikan(read("bukti/04-audit-sebelum.txt")))}

${fence(read("bukti/04-audit-sesudah.txt").split("\n").slice(-3).join("\n"))}

**Refleksi.** Severity high dan critical menunjukkan dampak potensial besar sehingga diprioritaskan. \`npm audit fix --force\` dapat mengubah major version dan API di luar yang dinyatakan manifest, jadi perbaikan sebaiknya dikerjakan di branch terpisah, diikuti tes dan peninjauan changelog. Dependabot dijadwalkan bulanan agar pembaruan rutin.

### Latihan 5 - Docker Multi-Stage
Dockerfile memiliki stage dependency dan runtime. Manifest dan lockfile disalin lebih dulu agar layer \`npm ci --omit=dev\` dapat di-cache ketika hanya source yang berubah. Runtime hanya membawa dependency produksi dan source, berjalan sebagai user non-root (\`USER node\`), dan menjalankan aplikasi pada port 3000. \`compose.example.yaml\` menjalankan Service A dan B pada port 3001 dan 3002.

${fence(docker)}

**Refleksi.** Multi-stage tidak membawa tool dan file build stage ke runtime sehingga image lebih kecil dan permukaan serangan lebih sempit; memisahkan penyalinan manifest dari source membuat cache dependency lebih efektif.

### Latihan 6 - GitHub Actions
\`.github/workflows/ci.yml\` memiliki empat job: build, test, security-audit, dan docker-build. Setup Node membaca \`.nvmrc\`, cache npm memakai lockfile, dan install memakai \`npm ci\`. Tiga job lanjutan bergantung pada build, sehingga syntax error menghentikan tahap berikutnya. Concurrency membatalkan run lama pada branch atau PR yang sama agar resource tidak terbuang.

Isi bagian ini dari hasil GitHub milikmu sendiri:
- Link PR: ISI_LINK_PR
- Run gagal (syntax error sengaja): ISI_LINK_RUN_GAGAL
- Run hijau setelah perbaikan: ISI_LINK_RUN_HIJAU
- Branch protection pada main (PR wajib, empat status check wajib): ISI_DESKRIPSI_ATAU_SCREENSHOT

**Refleksi.** security-audit menunggu build agar quality gate lanjutan hanya berjalan pada source yang lolos tahap dasar; konsekuensinya audit ikut tertunda ketika build rusak. Concurrency menghemat runner dan memastikan hasil yang dilihat berasal dari perubahan terbaru, bukan run lama.

## 4. Studi Kasus
**Studi Kasus 1 - Dependency Hell.** Service A memakai Express 4.22.3 dan Service B memakai Express 5.3.0, masing-masing dengan lockfile, node_modules, dan image sendiri. Isolasi container dipilih; trade-off dan alternatifnya ada di \`docs/dependencies.md\`.

**Studi Kasus 2 - Build Tidak Reproducible.** Diagnosis lima langkah (dibaca dari konfigurasi repo) dan bukti checksum ada di \`docs/reproducibility.md\`.

${tabelCek}

**Studi Kasus 3 - Dependensi Usang dan Rentan.** Klasifikasi, alasan tidak memakai \`--force\`, dan hasil audit ada di \`docs/security-audit.md\`.

## 5. Refleksi dan Kesimpulan
Lockfile, versi Node yang dipin, instalasi bersih dengan \`npm ci\`, dan cache berbasis lockfile membuat build lebih konsisten. Audit sebaiknya menghasilkan keputusan terukur: perbaiki dependency terdampak tanpa upgrade paksa. Docker mengisolasi graph dependency antarservice, sementara CI memberi quality gate yang sama untuk setiap PR.

## 6. Lampiran Bukti
Tambahkan screenshot asli dari layarmu: PR, riwayat Actions (gagal lalu hijau), empat job hijau, dan aturan branch protection. Keluaran perintah mentah ada di folder \`bukti/\`.
`;
fs.mkdirSync(path.join(root, "reports"), { recursive: true });
fs.writeFileSync(path.join(root, "reports/LAPORAN.md"), L);
console.log("Dibuat: reports/LAPORAN.md, docs/reproducibility.md, docs/security-audit.md");
const sisa = (L.match(/ISI_[A-Z_]+/g) || []);
if (sisa.length) console.log("Masih perlu kamu isi manual (dari GitHub):", [...new Set(sisa)].join(", "));
