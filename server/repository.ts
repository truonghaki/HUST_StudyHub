import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { Entry, Feedback, Summary } from "../client/domain.ts";
import { entries } from "./catalog.ts";

export function dataDirectory() {
  const dir = resolve(process.env.DATA_DIR || "var");
  if (process.env.REQUIRE_DISK === "true" && (!process.env.DATA_DIR || !existsSync(dir)))
    throw Error("Chưa gắn ổ dữ liệu");
  mkdirSync(dir, { recursive: true });
  return dir;
}
export function databasePath(demo: boolean) {
  return resolve(dataDirectory(), demo ? "studyhub-demo.sqlite" : "studyhub.sqlite");
}

// Individual synthetic records for the demo catalog only.
const fixtures: Record<string, number[]> = {
  "mau-01": [5, 5, 4, 5, 5, 4, 5, 5, 5, 5],
  "mau-02": [5, 4, 4, 5, 5, 5, 4, 5],
  "mau-03": [4, 4, 5, 4, 5],
  "mau-04": [5, 5, 5, 4, 5, 4],
  "mau-05": [4, 4, 5, 5],
  "mau-07": [5, 3, 4, 5],
  "mau-11": [4, 5, 4],
  "mau-12": [3, 2, 4],
  "mau-13": [4, 4, 5, 3],
  "mau-18": [3, 4],
  "mau-21": [5, 4, 4, 5],
};
export function repository(path: string, documents: Entry[] = entries) {
  const db = new DatabaseSync(path);
  db.exec(`
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
PRAGMA synchronous=FULL;
PRAGMA busy_timeout=3000;
CREATE TABLE IF NOT EXISTS config(key TEXT PRIMARY KEY, value TEXT NOT NULL) STRICT;
CREATE TABLE IF NOT EXISTS documents(id TEXT PRIMARY KEY) STRICT;
CREATE TABLE IF NOT EXISTS feedback(
 document TEXT NOT NULL REFERENCES documents(id),
 actor TEXT NOT NULL,
 stars INTEGER CHECK(stars BETWEEN 1 AND 5),
 reason TEXT CHECK(reason IN ('incorrect','outdated','duplicate')),
 updated TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CHECK (stars IS NOT NULL OR reason IS NOT NULL),
 PRIMARY KEY(document,actor)
) STRICT;
CREATE TABLE IF NOT EXISTS content(id TEXT PRIMARY KEY REFERENCES documents(id), hash TEXT NOT NULL) STRICT;
CREATE TEMP TABLE fixture AS SELECT document,actor,stars,reason FROM feedback WHERE 0;
`);
  db.prepare("INSERT OR IGNORE INTO config VALUES ('secret',?)").run(randomBytes(32).toString("hex"));
  const secret = String(db.prepare("SELECT value FROM config WHERE key='secret'").get()?.value);
  const add = db.prepare("INSERT OR IGNORE INTO documents VALUES(?)");
  const seed = db.prepare("INSERT INTO fixture VALUES(?,?,?,?)");
  const bind = db.prepare("INSERT OR IGNORE INTO content VALUES (?,?)");
  const bound = db.prepare("SELECT hash FROM content WHERE id=?");
  db.exec("BEGIN");
  try {
    for (const { id, isDemo, filePath } of documents) {
      add.run(id);
      if (!isDemo) {
        bind.run(id, filePath);
        if (bound.get(id)?.hash !== filePath) throw Error("PDF thay đổi cần mã tài liệu mới");
        continue;
      }
      fixtures[id]?.forEach((stars, i) => void seed.run(id, `sample${i}`, stars, null));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    db.close();
    throw err;
  }
  if (documents[0]?.isDemo)
    for (const [id, reasons] of Object.entries({
      "mau-11": ["incorrect", "outdated"],
      "mau-12": ["duplicate", "incorrect", "outdated"],
    })) {
      reasons.forEach((reason, i) => void seed.run(id, `report${i}`, null, reason));
    }
  const stats = db.prepare(`SELECT AVG(stars) average, COUNT(stars) votes,COUNT(reason) reports,
COUNT(CASE WHEN example=1 THEN stars END) sampleVotes,COUNT(CASE WHEN example=1 THEN reason END) sampleReports,
MAX(CASE WHEN actor=? THEN stars END) myStars,
MAX(CASE WHEN actor=? THEN reason END) myReason FROM (
 SELECT stars,reason,actor,0 example FROM feedback WHERE document=?
 UNION ALL SELECT stars,reason,actor,1 FROM fixture WHERE document=?
)`);
  const upsert = db.prepare(`INSERT INTO feedback(document,actor,stars,reason) VALUES(?,?,?,?)
ON CONFLICT(document,actor) DO UPDATE SET stars=COALESCE(excluded.stars,stars),
reason=COALESCE(excluded.reason,reason),updated=CURRENT_TIMESTAMP`);
  function summary(id: string, actor: string) {
    return stats.get(actor, actor, id, id) as Summary;
  }
  function sign(actor: string) {
    return createHmac("sha256", secret).update(actor).digest("hex");
  }
  return {
    summary,
    healthy() {
      return !!db.prepare("SELECT 1 FROM config WHERE key='secret'").get();
    },
    issue() {
      const actor = randomBytes(24).toString("hex");
      return `${actor}.${sign(actor)}`;
    },
    identify(token = "") {
      if (!/^[0-9a-f]{48}\.[0-9a-f]{64}$/.test(token)) return null;
      const [actor, signature] = token.split(".");
      return timingSafeEqual(Buffer.from(sign(actor)), Buffer.from(signature)) ? actor : null;
    },
    write(id: string, actor: string, value: Feedback) {
      upsert.run(id, actor, "stars" in value ? value.stars : null, "reason" in value ? value.reason : null);
      return summary(id, actor);
    },
    close: () => db.close(),
  };
}
