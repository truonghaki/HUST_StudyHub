import { resolve } from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { databasePath, dataDirectory } from "./repository.ts";

const source = new DatabaseSync(databasePath(!process.env.CATALOG_VERSION), { readOnly: true });
const path = resolve(dataDirectory(), `backup-${Date.now()}.sqlite`);
try {
  await backup(source, path);
  console.log(path);
} finally {
  source.close();
}
