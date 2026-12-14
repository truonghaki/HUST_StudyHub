import { DatabaseSync } from "node:sqlite";
import { databasePath } from "./repository.ts";

if (process.env.CATALOG_VERSION) throw Error("Chỉ được đặt lại kho mẫu");
if (!process.argv.includes("--confirm-demo"))
  throw Error("Chỉ dùng --confirm-demo khi muốn xóa phản hồi trong kho thử nghiệm riêng.");
const db = new DatabaseSync(databasePath(true));
db.exec("BEGIN; DELETE FROM feedback; DELETE FROM config; COMMIT");
db.close();
console.log("Đã đặt lại phản hồi của kho mẫu.");
