import assert from "node:assert/strict";
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { test } from "node:test";
import { catalog, loadLibrary } from "../server/catalog.ts";
import { importLibrary } from "../server/import.ts";
import { repository } from "../server/repository.ts";

test("Kho tách biệt, không lẫn phiếu, từ chối đầu vào chưa duyệt và sửa tệp", async () => {
  const temp = mkdtempSync(resolve(tmpdir(), "catalog-"));
  try {
    const doc = {
      ...catalog.documents[0],
      isDemo: false,
      permissionStatus: "approved",
      sourceLabel: "Nguồn kiểm thử",
    };
    const manifest = (change: object = {}) =>
      writeFileSync(
        resolve(temp, "catalog.json"),
        JSON.stringify({ courses: [catalog.courses[0]], documents: [{ ...doc, ...change }] }),
      );
    for (const invalid of [
      { sourceLabel: null },
      { permissionStatus: "pending" },
      { filePath: "../../x.pdf" },
      { sourceUrl: "https://example.org/private" },
      { isDemo: true },
    ]) {
      manifest(invalid);
      await assert.rejects(importLibrary(temp, temp, "test"));
    }
    manifest();
    await assert.rejects(importLibrary(temp, temp, "../other"));
    const file = resolve(temp, doc.filePath);
    writeFileSync(file, "invalid");
    await assert.rejects(importLibrary(temp, temp, "test"));
    // Simulated approved input inside a disposable test folder only.
    copyFileSync(resolve("output/pdf", doc.filePath), file);
    await importLibrary(temp, temp, "test");
    await assert.rejects(importLibrary(temp, temp, "test"));
    const library = loadLibrary(temp, "test");
    const dbFile = resolve(temp, "test.sqlite");
    const db = repository(dbFile, library.documents);
    const stats = db.summary(doc.id, "a");
    assert.equal(stats.votes, 0);
    assert.equal(stats.sampleVotes, 0);
    assert.equal(stats.sampleReports, 0);
    db.close();
    assert.throws(() => repository(dbFile, [{ ...library.documents[0], filePath: "changed.pdf" }]));
    writeFileSync(resolve(library.folder, library.documents[0].filePath), "invalid");
    assert.throws(() => loadLibrary(temp, "test"));
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
