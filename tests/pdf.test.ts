import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createCanvas } from "@napi-rs/canvas";
import { readPDF } from "../client/api.ts";
import { nextZoom, previewCount, renderScale } from "../client/reader.ts";
import { entries } from "../server/catalog.ts";

test("PDF.js đọc 27 tệp gồm bản ngắn và dài", async () => {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const lengths = new Set<number>();
  for (const doc of entries) {
    const task = getDocument({ data: new Uint8Array(readFileSync(`output/pdf/${doc.filePath}`)) });
    try {
      const pdf = await task.promise;
      lengths.add(pdf.numPages);
      for (let n = 1; n <= pdf.numPages; n++) {
        const page = await pdf.getPage(n);
        if (n <= previewCount(pdf.numPages)) {
          const viewport = page.getViewport({ scale: 0.5 });
          const surface = createCanvas(Math.ceil(viewport.width), Math.ceil(viewport.height));
          await page.render({ canvas: surface as unknown as HTMLCanvasElement, viewport }).promise;
          const pixel = surface.getContext("2d").getImageData(10, 2, 1, 1).data;
          assert.ok(pixel[2] > pixel[0], "Thiếu dải màu đầu trang PDF");
        }
        const content = (await page.getTextContent()).items.map((x) => ("str" in x ? x.str : "")).join("");
        const plain = (s: string) => s.normalize("NFC").replace(/\s/g, "");
        for (const field of [
          doc.title,
          doc.course.code,
          doc.semester || "Chưa rõ kỳ",
          ...doc.keywords,
          doc.sourceLabel || "",
        ]) {
          assert.ok(plain(content).includes(plain(field)), `${doc.id} trang ${n}: ${field}`);
        }
        if (doc.semester) {
          const year = Number(doc.semester.slice(0, 4));
          assert.equal(doc.yearLabel, `${year}–${year + 1}`);
        } else assert.equal(doc.yearLabel, null);
        assert.ok(doc.title.includes(doc.course.name));
        assert.ok(
          doc.title.startsWith(
            { past_exam: "Đề thi", lecture_slides: "Slide", summary: "Tóm tắt" }[doc.type],
          ),
        );

        assert.ok(content.includes("Dữ liệu mẫu"));
      }
    } finally {
      await task.destroy();
    }
  }
  assert.deepEqual([...lengths].sort(), [2, 4]);
});
test("Chặn tải PDF bị hỏng, mất mạng hoặc không đủ quyền", async (t) => {
  const doc = entries[0];
  for (const status of [403, 404, 200, 0]) {
    const mock = t.mock.method(globalThis, "fetch", async () => {
      if (!status) throw Error("offline");
      return new Response("bad", { status });
    });
    await assert.rejects(readPDF(doc));
    mock.mock.restore();
  }
});

test("Giới hạn trang, kích cỡ và thu phóng nhanh", () => {
  assert.deepEqual([1, 2, 3, 4, 50].map(previewCount), [1, 2, 3, 3, 3]);
  for (const [w, h] of [
    [100, 4000],
    [4000, 100],
    [595, 750],
  ]) {
    const scale = renderScale(w, h);
    assert.ok(w * scale <= 2200.01 && h * scale <= 3200.01);
  }
  assert.throws(() => renderScale(0, 20));
  let zoom = 1;
  for (let i = 0; i < 100; i++) zoom = nextZoom(zoom, 0.25);
  assert.equal(zoom, 3);
  for (let i = 0; i < 100; i++) zoom = nextZoom(zoom, -0.25);
  assert.equal(zoom, 0.5);
});
