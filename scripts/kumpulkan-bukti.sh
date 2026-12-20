#!/usr/bin/env bash
# Menjalankan Latihan 1-5 di komputermu dan menyimpan keluaran asli ke folder bukti/.
# Jalankan dari root repo:  bash scripts/kumpulkan-bukti.sh
# Butuh internet (npm registry). Tidak mengubah package.json repo ini.
set -u
cd "$(dirname "$0")/.."
ROOT="$(pwd)"
mkdir -p bukti
tmpbase="$(mktemp -d)"
trap 'rm -rf "$tmpbase"' EXIT

echo ">> 00 Environment"
{
  echo "OS: $(node -p "process.platform + ' ' + require('os').release()")"
  echo "Git: $(git --version 2>&1)"
  echo "Node: $(node -v)"
  echo "npm: $(npm -v)"
  echo "nvm: $(nvm version 2>/dev/null | head -1 || true)"
  echo "Docker: $(docker --version 2>/dev/null | head -1)"
  echo ".nvmrc: $(cat .nvmrc)"
} > bukti/00-environment.txt 2>/dev/null

echo ">> 01 Manifest dan lockfile"
rm -rf node_modules && npm ci > /dev/null 2>&1
{
  echo "\$ npm ls --depth=0"; npm ls --depth=0 2>&1
  echo; echo "ENTRI_GRAPH: $(npm ls --all --parseable 2>/dev/null | wc -l | tr -d ' ')"
  echo; echo "\$ grep -A3 '\"node_modules/express\"' package-lock.json"
  grep -A3 '"node_modules/express"' package-lock.json
  echo; echo "Lockfile dilacak git: $(git ls-files package-lock.json 2>/dev/null | head -1)"
} > bukti/01-manifest-lockfile.txt 2>&1

echo ">> 02 npm ci vs npm install (checksum)"
rm -rf node_modules && npm ci > /dev/null 2>&1; h1=$(node scripts/checksum.js node_modules)
rm -rf node_modules && npm ci > /dev/null 2>&1; h2=$(node scripts/checksum.js node_modules)
rm -rf node_modules && npm install > /dev/null 2>&1; h3=$(node scripts/checksum.js node_modules)
printf "npm ci pertama\t%s\nnpm ci kedua\t%s\nnpm install (lockfile sama)\t%s\n" "$h1" "$h2" "$h3" > bukti/02-checksum.txt
rm -rf node_modules && npm ci > /dev/null 2>&1

echo ">> 03 Pin versi vs range (folder sementara)"
a="$tmpbase/range"; mkdir -p "$a"; cd "$a"; npm init -y > /dev/null 2>&1
npm install express@^4.18.2 > /dev/null 2>&1
v_range=$(node -p "require('./node_modules/express/package.json').version")
dep_range=$(node -p "require('./package.json').dependencies.express")
b="$tmpbase/exact"; mkdir -p "$b"; cd "$b"; npm init -y > /dev/null 2>&1
npm install express@4.18.2 --save-exact > /dev/null 2>&1
v_exact=$(node -p "require('./node_modules/express/package.json').version")
dep_exact=$(node -p "require('./package.json').dependencies.express")
printf "range\t%s\t%s\nexact\t%s\t%s\n" "$dep_range" "$v_range" "$dep_exact" "$v_exact" > "$ROOT/bukti/03-pin-vs-range.txt"

echo ">> 04 Audit keamanan (di folder exact, express 4.18.2)"
cd "$b"
npm audit > "$ROOT/bukti/04-audit-sebelum.txt" 2>&1
npm audit --json > "$ROOT/bukti/04-audit-sebelum.json" 2>/dev/null
npm install express@4.22.3 --save-exact > "$ROOT/bukti/04-perbaikan.txt" 2>&1
npm audit > "$ROOT/bukti/04-audit-sesudah.txt" 2>&1
npm audit --json > "$ROOT/bukti/04-audit-sesudah.json" 2>/dev/null
cd "$ROOT"

echo ">> 05 Docker"
if command -v docker > /dev/null 2>&1 && docker info > /dev/null 2>&1; then
  { docker build -t latihan-app:1.0.0 . 2>&1 | tail -5; echo; docker images latihan-app; } > bukti/05-docker.txt 2>&1
else
  echo "Docker tidak tersedia di komputer ini. Build image divalidasi oleh job docker-build di GitHub Actions." > bukti/05-docker.txt
fi

echo ">> Selesai. Keluaran asli ada di folder bukti/. Lanjut: node scripts/buat-laporan.js"
