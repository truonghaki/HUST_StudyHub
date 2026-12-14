// Read-only verification for a running StudyHub build. No writes or cookies are necessary.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
const base = process.argv[2] || "http://127.0.0.1:4173";
const hash = (data) => createHash("sha256").update(data).digest("hex");
const get = async (path, expected = 200) => {
  const r = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(20000),
  });
  assert.equal(r.status, expected, path);
  return r;
};
const html = await (
  await get("/?q=giai+tich&term=20251&kind=past_exam")
).text();
assert.match(html, /HUST StudyHub/);
const prod = html.includes("/assets/");
if (prod) {
  for (const name of readdirSync("dist/assets").filter((n) =>
    /\.(css|m?js|woff2)$/.test(n),
  )) {
    const body = await (await get("/assets/" + name)).arrayBuffer();
    assert.equal(
      hash(new Uint8Array(body)),
      hash(readFileSync("dist/assets/" + name)),
      name,
    );
  }
  for (const path of [
    "/references/",
    "/sample-data/catalog-template.json",
    "/docs/DEVELOPMENT_LOG.md",
    "/server/catalog.json",
    "/var/studyhub-demo.sqlite",
    "/.env",
  ]) {
    await get(path, 404);
  }
  console.log("OK assets and private paths");
} else await get("/main.tsx");
await get("/api/health");
const start = performance.now();
const catalog = await (await get("/api/catalog")).json();
assert.ok(catalog.length > 0);
const demo = catalog[0].isDemo;
if (demo)
  assert.equal(
    catalog.length,
    JSON.parse(readFileSync("server/catalog.json", "utf8")).documents.length,
  );
else
  assert.ok(
    catalog.every((d) => !d.sampleVotes && !d.sampleReports && !d.isDemo),
  );
console.log(
  "GET /api/catalog",
  catalog.length,
  "docs",
  Math.round(performance.now() - start),
  "ms",
);
for (const item of catalog) {
  assert.match(item.filePath, /^[a-z0-9-]+\.pdf$/);
  assert.equal(item.isDemo, demo);
  const file = await get("/pdf/" + item.filePath);
  assert.match(file.headers.get("content-type"), /application\/pdf/);
  assert.equal(
    hash(new Uint8Array(await file.arrayBuffer())),
    demo
      ? hash(readFileSync("output/pdf/" + item.filePath))
      : item.filePath.slice(0, -4),
  );
}
await get("/pdf/missing.pdf", 404);
console.log("OK", catalog.length, "PDF SHA-256 + 404", base);
