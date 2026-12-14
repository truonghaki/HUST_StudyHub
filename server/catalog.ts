import { createHash } from "node:crypto";
import { lstatSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { catalogSchema, type Entry } from "../client/domain.ts";

export function readCatalog(file: string | URL) {
  const data = catalogSchema.parse(JSON.parse(readFileSync(file, "utf8").replace(/^\uFEFF/, "")));
  const documents: Entry[] = data.documents.map((d) => {
    const course = data.courses.find((c) => c.id === d.courseId);
    if (!course) throw Error("Thiếu học phần");
    return { ...d, course };
  });
  return { data, documents };
}
export const { data: catalog, documents: entries } = readCatalog(new URL("./catalog.json", import.meta.url));
if (entries.some((doc) => !doc.isDemo)) throw Error("Kho mặc định chỉ chấp nhận tài liệu mẫu");
export const demoLibrary = { documents: entries, folder: resolve("output/pdf"), isDemo: true };
export function digest(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}
export function releaseDir(dir: string, version: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,39}$/.test(version)) throw Error("Tên phiên bản không hợp lệ");
  return resolve(dir, "libraries", version);
}
export function loadLibrary(dir: string, version?: string) {
  if (!version) return demoLibrary;
  const folder = releaseDir(dir, version);
  const { documents } = readCatalog(resolve(folder, "catalog.json"));
  for (const d of documents) {
    const file = resolve(folder, d.filePath);
    if (d.isDemo || !lstatSync(file).isFile() || d.filePath !== `${digest(readFileSync(file))}.pdf`)
      throw Error("Tệp chưa duyệt hoặc sai mã kiểm tra");
  }
  return { documents, folder, isDemo: false };
}
