import { copyFileSync, mkdirSync, writeFileSync } from "node:fs";
import { itemsSchema } from "../client/domain.ts";
import { entries } from "../server/catalog.ts";
import { repository } from "../server/repository.ts";

// With a backend, Vercel forwards both API and PDF requests to that server.
if (!process.env.STUDYHUB_ORIGIN) {
  const db = repository(":memory:");
  try {
    const items = itemsSchema.parse(
      entries.map((doc) => ({ ...doc, ...db.summary(doc.id, ""), readOnly: true })),
    );
    mkdirSync("dist-vercel/demo", { recursive: true });
    mkdirSync("dist-vercel/pdf", { recursive: true });
    for (const item of items) {
      if (!item.isDemo) throw Error("Chỉ xuất tài liệu mẫu");
      copyFileSync(`output/pdf/${item.filePath}`, `dist-vercel/pdf/${item.filePath}`);
    }
    writeFileSync("dist-vercel/demo/catalog.json", JSON.stringify(items));
    writeFileSync("dist-vercel/demo/status.txt", "Demo read-only");
  } finally {
    db.close();
  }
}
