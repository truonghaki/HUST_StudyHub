import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { type Item, warn } from "../client/domain.ts";
import { createApp } from "../server/app.ts";
import { repository } from "../server/repository.ts";

test("Ràng buộc SQL, lưu lại sau khi mở lại DB", () => {
  const dir = mkdtempSync(join(tmpdir(), "studyhub-"));
  const path = join(dir, "db.sqlite");
  let db = repository(path);
  try {
    assert.throws(() => db.write("mau-06", "a", { stars: 6 }));
    assert.throws(() => db.write("mau-06", "a", { stars: 0 }));
    assert.throws(() => db.write("missing", "a", { stars: 5 }));
    const cookie = db.issue();
    db.write("mau-06", "a", { stars: 1 });
    db.close();
    db = repository(path);
    assert.ok(db.identify(cookie));
    assert.equal(db.summary("mau-06", "a").myStars, 1);
  } finally {
    db.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
test("API ẩn danh, ba phiên, sửa sao, ngưỡng báo cáo, không cho ghi thay người khác", async () => {
  const db = repository(":memory:");
  const server = createApp(db).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    const url = `http://127.0.0.1:${addr.port}`;
    async function catalog(cookie = "") {
      const response = await fetch(`${url}/api/catalog`, { headers: { cookie } });
      const data: Item[] = await response.json();
      return { cookie: response.headers.get("set-cookie")?.split(";")[0] || cookie, doc: data[5] };
    }
    const [a, b, c] = await Promise.all([catalog(), catalog(), catalog()]);
    const send = (cookie: string, body: unknown, id = a.doc.id, origin = url) =>
      fetch(`${url}/api/documents/${id}/feedback`, {
        method: "PUT",
        headers: { cookie, origin, "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    assert.equal((await send("", { stars: 1 })).status, 403);
    assert.equal((await send(a.cookie.slice(0, -2), { stars: 1 })).status, 403);
    assert.equal((await send(a.cookie, { stars: 1 }, "x")).status, 404);
    assert.equal((await send(a.cookie, { stars: 1 }, a.doc.id, "https://other.invalid")).status, 403);
    for (const invalid of [
      { stars: 0 },
      { stars: 6 },
      { stars: 1.5 },
      { stars: "5" },
      { reason: "bad" },
      { actor: "other", stars: 2 },
    ]) {
      assert.equal((await send(a.cookie, invalid)).status, 400);
    }
    assert.equal((await send(a.cookie, { stars: 1 })).status, 200);
    assert.equal((await send(a.cookie, { stars: 5 })).status, 200);
    const seen = (await catalog(b.cookie)).doc;
    assert.equal(seen.votes, 1);
    assert.equal(seen.sampleVotes, 0);
    assert.equal(seen.average, 5);
    assert.equal(seen.myStars, null);
    await send(b.cookie, { stars: 3 });
    assert.equal((await catalog(a.cookie)).doc.average, 4);
    await send(a.cookie, { reason: "duplicate" });
    await send(a.cookie, { reason: "outdated" });
    await send(b.cookie, { reason: "incorrect" });
    const two = (await catalog(a.cookie)).doc;
    assert.equal(two.reports, 2);
    assert.equal(two.myReason, "outdated");
    assert.equal(two.myStars, 5);
    assert.equal(warn(two), false);
    await send(c.cookie, { reason: "outdated" });
    assert.equal(warn((await catalog(b.cookie)).doc), true);
    const burst = await Promise.all(Array.from({ length: 8 }, () => send(a.cookie, { stars: 4 })));
    assert.ok(burst.every((r) => r.status === 200));
    const updated = (await catalog(b.cookie)).doc;
    assert.equal(updated.average, 3.5);
    assert.equal(updated.votes, 2);
    assert.equal(updated.reports, 3);
    assert.equal((await fetch(`${url}/pdf/unknown.pdf`)).status, 404);
    assert.equal((await fetch(`${url}/pdf/mau-01.pdf`)).headers.get("content-type"), "application/pdf");
  } finally {
    server.close();
    db.close();
  }
});

test("HTTPS, cookie ký, kiểm tra origin, kích thước và quyền API", async () => {
  const previous = process.env.SECURE_COOKIE;
  process.env.SECURE_COOKIE = "true";
  const db = repository(":memory:");
  const server = createApp(db).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    const host = `127.0.0.1:${addr.port}`;
    const base = `http://${host}`;
    assert.equal((await fetch(`${base}/api/health`)).status, 200);
    const catalog = await fetch(`${base}/api/catalog`);
    assert.equal(catalog.headers.get("cache-control"), "no-store");
    const header = catalog.headers.get("set-cookie") || "";
    for (const attribute of ["__Host-studyhub=", "HttpOnly", "Secure", "SameSite=Lax", "Path=/"])
      assert.ok(header.includes(attribute));
    const docs: Item[] = await catalog.json();
    assert.equal(docs[0].sampleVotes, docs[0].votes);
    assert.equal(docs[10].sampleReports, 2);
    assert.equal(docs[11].sampleReports, 3);
    assert.equal(Object.hasOwn(docs[0], "actor"), false);
    const request = (origin: string, body: string, site = "same-origin") =>
      fetch(`${base}/api/documents/mau-01/feedback`, {
        method: "PUT",
        headers: {
          origin,
          cookie: header.split(";")[0],
          "Content-Type": "application/json",
          "Sec-Fetch-Site": site,
        },
        body,
      });
    const valid = JSON.stringify({ stars: 2 });
    assert.equal((await request(base, valid)).status, 403);
    assert.equal((await request("https://other.invalid", valid)).status, 403);
    assert.equal((await request(`https://${host}`, "{")).status, 400);
    assert.equal((await request(`https://${host}`, "x".repeat(1200))).status, 413);
    const result = await request(`https://${host}`, valid);
    assert.equal(result.status, 200);
    const stats = await result.json();
    assert.equal(stats.votes, stats.sampleVotes + 1);
  } finally {
    server.close();
    db.close();
    if (previous === undefined) delete process.env.SECURE_COOKIE;
    else process.env.SECURE_COOKIE = previous;
  }
});

test("Proxy Vercel chỉ cho site HTTPS đã cấu hình gửi phản hồi", async () => {
  const secure = process.env.SECURE_COOKIE;
  const origin = process.env.PUBLIC_ORIGIN;
  const db = repository(":memory:");
  process.env.SECURE_COOKIE = "true";
  process.env.PUBLIC_ORIGIN = "https://preview.example.org";
  const server = createApp(db).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    const url = `http://127.0.0.1:${addr.port}`;
    const result = await fetch(`${url}/api/catalog`);
    const cookie = result.headers.get("set-cookie")?.split(";")[0] || "";
    const put = (source: string) =>
      fetch(`${url}/api/documents/mau-06/feedback`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", cookie, origin: source },
        body: JSON.stringify({ stars: 4 }),
      });
    assert.equal((await put("https://other.example.org")).status, 403);
    assert.equal((await put(process.env.PUBLIC_ORIGIN)).status, 200);
  } finally {
    server.close();
    db.close();
    if (origin === undefined) delete process.env.PUBLIC_ORIGIN;
    else process.env.PUBLIC_ORIGIN = origin;
    if (secure === undefined) delete process.env.SECURE_COOKIE;
    else process.env.SECURE_COOKIE = secure;
  }
});
