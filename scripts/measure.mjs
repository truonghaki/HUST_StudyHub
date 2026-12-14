import { readFileSync } from "node:fs";
import { z } from "zod";
const seconds = z.number().positive().nullable();
const flag = z.boolean().nullable();
const score = z.number().int().min(1).max(5).nullable();
const schema = z
  .array(
    z.object({
      id: z.enum(["P01", "P02", "P03", "P04", "P05", "P06"]),
      baselineSeconds: seconds,
      comparable: z.boolean(),
      mvpSeconds: seconds,
      success: flag,
      assisted: flag,
      confidenceBefore: score,
      confidenceAfter: score,
      reportSuccess: flag,
      reuseIntent: flag,
    }),
  )
  .max(6)
  .refine((rows) => new Set(rows.map((r) => r.id)).size === rows.length);
const rows = schema.parse(
  JSON.parse(
    readFileSync(process.argv[2] || "docs/validation-template.json", "utf8"),
  ),
);
function report(label, values) {
  if (!values.length) return console.log(label, "— chưa có dữ liệu");
  console.log(label, values.filter(Boolean).length, "/", values.length);
}
report(
  "Tìm thành công không cần trợ giúp",
  rows.flatMap((r) =>
    r.success === null || (r.success && r.assisted === null)
      ? []
      : [r.success && !r.assisted],
  ),
);
report(
  "Báo cáo thành công",
  rows.flatMap((r) => (r.reportSuccess === null ? [] : [r.reportSuccess])),
);
report(
  "Dự định dùng lại",
  rows.flatMap((r) => (r.reuseIntent === null ? [] : [r.reuseIntent])),
);
const scores = rows.flatMap((r) =>
  r.confidenceAfter ? [r.confidenceAfter] : [],
);
console.log(
  "Tự tin sau thử nghiệm",
  scores.length
    ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(2)
    : "— chưa có dữ liệu",
  "n =",
  scores.length,
);
const paired = rows
  .flatMap((r) =>
    r.comparable && r.success && r.baselineSeconds && r.mvpSeconds
      ? [100 * (1 - r.mvpSeconds / r.baselineSeconds)]
      : [],
  )
  .sort((a, b) => a - b);
const i = Math.floor(paired.length / 2);
console.log(
  "Trung vị giảm thời gian",
  paired.length
    ? ((paired[i] + paired[Math.floor((paired.length - 1) / 2)]) / 2).toFixed(
        1,
      ) + "%"
    : "— chưa có cặp hợp lệ",
  "n =",
  paired.length,
);
for (const r of rows)
  if (r.confidenceBefore && r.confidenceAfter)
    console.log(
      r.id,
      "thay đổi tự tin",
      r.confidenceAfter - r.confidenceBefore,
    );
