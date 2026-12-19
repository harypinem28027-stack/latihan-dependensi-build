const test = require("node:test");
const assert = require("node:assert");
const app = require("../index");

test("GET /health mengembalikan status ok", async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const res = await fetch(`http://127.0.0.1:${port}/health`);
  const body = await res.json();
  server.close();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.status, "ok");
});

test("GET / mengembalikan pesan", async () => {
  const server = app.listen(0);
  const { port } = server.address();
  const res = await fetch(`http://127.0.0.1:${port}/`);
  const body = await res.json();
  server.close();
  assert.strictEqual(res.status, 200);
  assert.ok(body.message);
});
