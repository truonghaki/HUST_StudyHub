import assert from "node:assert/strict";
import { test } from "node:test";
import type { Item } from "../client/domain.ts";
import {
  complete,
  type Filters,
  initial,
  keywords,
  normalize,
  options,
  related,
  search,
} from "../client/search.ts";
import { entries } from "../server/catalog.ts";

const docs: Item[] = entries.map((d) => ({
  ...d,
  votes: 0,
  sampleVotes: 0,
  sampleReports: 0,
  reports: 0,
  myStars: null,
  myReason: null,
  average: null,
}));
const find = (q: string, opts: Partial<Filters> = {}) => search(docs, { ...initial, q, ...opts });
test("Dấu, đ, chữ hoa, mã, bí danh, từ khóa", () => {
  assert.equal(normalize("  Đồ    THỊ "), "do thi");
  assert.deepEqual(find("dai SO tuyen"), find("Đại số tuyến"));
  assert.equal(find("mAu001").length, 3);
  assert.equal(find("CTDL")[0].course.code, "MAU002");
  assert.equal(find("dao ham")[0].course.code, "MAU001");
  assert.equal(find("ngan xep slide").length, 1);
});
test("Ưu tiên mã chính xác trước tiêu đề", () => {
  const other = { ...docs[2], title: "MAU001" };
  assert.equal(search([other, docs[0]], { ...initial, q: "MAU001" })[0], docs[0]);
});
test("Rỗng và không khớp", () => {
  assert.deepEqual(find("  "), docs);
  assert.equal(find("zzz").length, 0);
});
test("Giao của từ khóa, kỳ và loại", () => {
  assert.deepEqual(find("giai tich", { term: "20251", kind: "past_exam" }), [docs[0]]);
  assert.equal(find("giai tich", { term: "20242", kind: "past_exam" }).length, 0);
  assert.deepEqual(options([docs[0]]), { terms: ["20251"], kinds: ["past_exam"] });
});
test("Kỳ thiếu và chưa đánh giá xếp cuối, sắp xếp giữ lọc", () => {
  assert.equal(find("", { sort: "newest" }).at(-1)?.semester, null);
  const rated = { ...docs[2], average: 3, votes: 1 };
  assert.deepEqual(search([docs[0], rated, docs[5]], { ...initial, kind: "summary", sort: "rating" }), [
    rated,
    docs[5],
  ]);
});

test("Gợi ý theo môn, bí danh, tên và từ khóa chỉ trong kết quả", () => {
  assert.equal(complete(docs, "ĐẠI SO")[0].code, "MAU003");
  assert.equal(complete(docs, "mau002")[0].code, "MAU002");
  assert.equal(complete(docs, "ctdl")[0].code, "MAU002");
  assert.deepEqual(complete([], "mau"), []);
  assert.equal(new Set(complete(docs, "mau").map((c) => c.id)).size, 5);
  assert.ok(keywords(find("dao ham"), "dao ham").includes("Đạo hàm và tiếp tuyến"));
  assert.deepEqual(keywords([], "abc"), []);
});
test("Cùng học phần, không gồm tài liệu hiện tại, kỳ chưa biết sau cùng", () => {
  assert.deepEqual(
    related(docs, docs[0]).map((d) => d.id),
    ["mau-21", "mau-11"],
  );
  assert.deepEqual(related([docs[0]], docs[0]), []);
});
