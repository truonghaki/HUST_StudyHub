import { resolve } from "node:path";
import express from "express";
import { createApp } from "./app.ts";
import { loadLibrary } from "./catalog.ts";
import { databasePath, dataDirectory, repository } from "./repository.ts";

const dev = process.argv.includes("--dev");
const library = loadLibrary(dataDirectory(), process.env.CATALOG_VERSION);
const db = repository(databasePath(library.isDemo), library.documents);
const app = createApp(db, library);
if (dev) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    root: resolve("client"),
    configFile: false,
    server: { middlewareMode: true, fs: { allow: [resolve("client"), resolve("node_modules")] } },
  });
  app.use(vite.middlewares);
} else app.use(express.static(resolve("dist")));
const port = Number(process.env.PORT || (dev ? 5173 : 4173));
const host = process.env.HOST || "127.0.0.1";
const server = app.listen(port, host, () => console.log(`StudyHub http://${host}:${port}`));

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}
process.once("SIGTERM", shutdown);
process.once("SIGINT", shutdown);
