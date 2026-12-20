// Menghitung SHA-256 "manifest" dari seluruh file di node_modules (lintas OS).
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.resolve(process.argv[2] || "node_modules");
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.isFile()) files.push(p);
  }
})(root);

const rel = (f) => path.relative(root, f).split(path.sep).join("/");
files.sort((a, b) => (rel(a) < rel(b) ? -1 : 1));
const lines = files.map(
  (f) => crypto.createHash("sha256").update(fs.readFileSync(f)).digest("hex") + "  " + rel(f)
);
console.log(crypto.createHash("sha256").update(lines.join("\n")).digest("hex").toUpperCase());
