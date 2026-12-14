import {
  existsSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, resolve } from "node:path";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { digest, readCatalog, releaseDir } from "./catalog.ts";

// Only local, permission-cleared PDFs. The original manifest and arbitrary extra fields are never published.
export async function importLibrary(input: string, dataDir: string, version: string) {
  const destination = releaseDir(dataDir, version);
  if (existsSync(destination)) throw Error("Phiên bản đã tồn tại. Hãy dùng tên mới.");
  const { data } = readCatalog(resolve(input, "catalog.json"));
  if (data.documents.some((d) => d.isDemo)) throw Error("Không được nhập dữ liệu mẫu");
  mkdirSync(dirname(destination), { recursive: true });
  const stage = mkdtempSync(resolve(dirname(destination), ".pending-"));
  try {
    const seen = new Set<string>();
    for (const d of data.documents) {
      const path = resolve(input, d.filePath);
      const stat = lstatSync(path);
      if (!stat.isFile() || stat.size > 50 * 1024 * 1024) throw Error("Cần một PDF cục bộ, tối đa 50 MiB");
      const bytes = readFileSync(path);
      const file = `${digest(bytes)}.pdf`;
      if (seen.has(file)) throw Error("Trùng nội dung PDF");
      seen.add(file);
      if (!bytes.subarray(0, 5).equals(Buffer.from("%PDF-")) || !bytes.subarray(-1024).includes("%%EOF"))
        throw Error("PDF không hợp lệ");
      const task = getDocument({ data: new Uint8Array(bytes), stopAtErrors: true });
      try {
        const pdf = await task.promise;
        if (!pdf.numPages || (await pdf.hasJSActions()) || (await pdf.getAttachments()))
          throw Error("PDF rỗng, có script hoặc tệp đính kèm");
        for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) await (await pdf.getPage(i)).getOperatorList();
      } finally {
        await task.destroy();
      }
      writeFileSync(resolve(stage, file), bytes, { flag: "wx" });
      d.filePath = file;
    }
    writeFileSync(resolve(stage, "catalog.json"), JSON.stringify(data, null, 2));
    renameSync(stage, destination);
    return data.documents.length;
  } catch (error) {
    rmSync(stage, { recursive: true, force: true });
    throw error;
  }
}
