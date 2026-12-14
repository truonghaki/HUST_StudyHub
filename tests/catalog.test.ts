import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { catalogSchema } from "../client/domain.ts";
import { catalog, entries } from "../server/catalog.ts";

test("Kiểm tra học phần và PDF mẫu", () => {
  assert.equal(catalog.courses.length, 10);
  assert.equal(entries.length, 27);
  for (const d of entries) {
    assert.equal(d.course.id, d.courseId);
    assert.equal(readFileSync(`output/pdf/${d.filePath}`).subarray(0, 5).toString(), "%PDF-");
  }
});
test("Chặn trùng, sai khóa, dữ liệu chưa duyệt và đường dẫn lạ", () => {
  for (const changes of [
    { id: entries[1].id },
    { courseId: "unknown" },
    { permissionStatus: "pending" },
    { isDemo: false },
    { filePath: "../x.pdf" },
    { semester: "HK1" },
  ]) {
    const documents = [{ ...entries[0], ...changes }, ...catalog.documents.slice(1)];
    assert.equal(catalogSchema.safeParse({ ...catalog, documents }).success, false);
  }
});
