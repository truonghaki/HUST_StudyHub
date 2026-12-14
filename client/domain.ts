import { z } from "zod";
export const types = { past_exam: "Đề thi", lecture_slides: "Slide bài giảng", summary: "Tóm tắt" };
export const reasons = {
  incorrect: "Nội dung sai",
  outdated: "Tài liệu lỗi thời",
  duplicate: "Tài liệu trùng lặp",
};
export type Reason = keyof typeof reasons;
export const feedback = z.union([
  z.strictObject({ stars: z.number().int().min(1).max(5) }),
  z.strictObject({ reason: z.enum(["incorrect", "outdated", "duplicate"]) }),
]);
export type Feedback = z.infer<typeof feedback>;
const id = z
  .string()
  .max(80)
  .regex(/^[a-z0-9-]+$/);
const label = z.string().trim().min(1).max(200);
const course = z.object({
  id,
  code: z
    .string()
    .max(24)
    .regex(/^[A-Z0-9-]+$/),
  name: label,
  aliases: z.array(label),
});
const resource = z
  .object({
    id,
    courseId: id,
    title: label,
    keywords: z.array(label),
    semester: z
      .string()
      .regex(/^\d{4}[123]$/)
      .nullable(),
    yearLabel: label.nullable(),
    type: z.enum(["past_exam", "lecture_slides", "summary"]),
    sourceLabel: label.nullable(),
    sourceUrl: z.url({ protocol: /^https$/ }).nullable(),
    filePath: z.string().regex(/^[a-z0-9-]+\.pdf$/),
    language: label.nullable(),
    isDemo: z.boolean(),
    permissionStatus: z.enum(["synthetic", "approved"]),
  })
  .refine(
    (d) =>
      d.isDemo
        ? d.permissionStatus === "synthetic"
        : d.permissionStatus === "approved" && !!d.sourceLabel && d.sourceUrl === null,
    "Thiếu nguồn hoặc quyền phát hành",
  );
export const catalogSchema = z
  .object({ courses: z.array(course).min(1), documents: z.array(resource).min(1) })
  .refine(({ courses, documents }) => {
    const unique = (items: string[]) => new Set(items).size === items.length;
    return (
      unique(courses.map((c) => c.id)) &&
      unique(courses.map((c) => c.code)) &&
      documents.every((d) => d.isDemo === documents[0].isDemo) &&
      unique(documents.map((d) => d.id)) &&
      unique(documents.map((d) => d.filePath)) &&
      documents.every((d) => courses.some((c) => c.id === d.courseId))
    );
  }, "Mã trùng hoặc thiếu học phần");
export type Entry = z.infer<typeof resource> & { course: z.infer<typeof course> };

const count = z.number().int().nonnegative();
export const summarySchema = z
  .object({
    average: z.number().min(1).max(5).nullable(),
    votes: count,
    sampleVotes: count,
    sampleReports: count,
    reports: count,
    myStars: z.number().int().min(1).max(5).nullable(),
    myReason: z.enum(["incorrect", "outdated", "duplicate"]).nullable(),
  })
  .refine(
    (d) =>
      d.votes >= d.sampleVotes && d.reports >= d.sampleReports && (d.votes === 0) === (d.average === null),
  );
export const itemsSchema = z.array(
  resource
    .and(z.object({ course, readOnly: z.boolean().optional() }))
    .and(summarySchema)
    .refine((d) => d.courseId === d.course.id && (d.isDemo || (!d.sampleReports && !d.sampleVotes))),
);
export type Summary = z.infer<typeof summarySchema>;
export type Item = Entry & Summary & { readOnly?: boolean };
export const warn = (d: Summary) => d.reports >= 3;
