import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { databasePath, repository } from "../server/repository.ts";

test("Ổ bền vững bắt buộc, tách DB, sao lưu và đọc lại sau khởi động", async () => {
  const dir = mkdtempSync(resolve(tmpdir(), "persist-"));
  const { DATA_DIR, REQUIRE_DISK } = process.env;
  try {
    process.env.REQUIRE_DISK = "true";
    process.env.DATA_DIR = resolve(dir, "absent");
    assert.throws(() => databasePath(false));
    process.env.DATA_DIR = dir;
    const path = databasePath(true);
    assert.notEqual(path, databasePath(false));
    const db = repository(path);
    const token = db.issue();
    const actor = db.identify(token);
    assert.ok(actor);
    db.write("mau-06", actor, { stars: 4 });
    db.write("mau-06", actor, { reason: "incorrect" });
    const copy = resolve(dir, "copy.sqlite");
    const source = new DatabaseSync(path, { readOnly: true });
    await backup(source, copy);
    source.close();
    db.close();
    for (const file of [path, copy]) {
      const loaded = repository(file);
      assert.equal(loaded.identify(token), actor);
      const stats = loaded.summary("mau-06", actor);
      assert.equal(stats.myStars, 4);
      assert.equal(stats.myReason, "incorrect");
      assert.equal(stats.votes, 1);
      loaded.close();
    }
  } finally {
    if (DATA_DIR === undefined) delete process.env.DATA_DIR;
    else process.env.DATA_DIR = DATA_DIR;
    if (REQUIRE_DISK === undefined) delete process.env.REQUIRE_DISK;
    else process.env.REQUIRE_DISK = REQUIRE_DISK;
    rmSync(dir, { recursive: true, force: true });
  }
});
