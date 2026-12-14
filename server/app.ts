import { resolve } from "node:path";
import express from "express";
import { feedback } from "../client/domain.ts";
import { demoLibrary } from "./catalog.ts";
import type { repository } from "./repository.ts";

export function createApp(repo: ReturnType<typeof repository>, library = demoLibrary) {
  const { documents: entries, folder } = library;
  const secure = process.env.SECURE_COOKIE === "true";
  const frontend = process.env.PUBLIC_ORIGIN;
  if (frontend && (!secure || new URL(frontend).origin !== frontend || !frontend.startsWith("https://")))
    throw Error("PUBLIC_ORIGIN cần origin HTTPS và SECURE_COOKIE=true");
  const cookieName = `${secure ? "__Host-" : ""}studyhub${library.isDemo ? "" : "-live"}`;
  const app = express();
  const cookie = (req: express.Request) =>
    repo.identify(
      req.headers.cookie
        ?.split(/;\s*/)
        .find((c) => c.startsWith(`${cookieName}=`))
        ?.slice(cookieName.length + 1),
    );
  app.disable("x-powered-by");
  app.use((_req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Referrer-Policy": "no-referrer",
    });
    next();
  });
  app.use("/api", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });
  app.get("/api/health", (_req, res) => res.sendStatus(repo.healthy() ? 200 : 503));
  app.get("/api/catalog", (req, res) => {
    let actor = cookie(req);
    if (!actor) {
      const token = repo.issue();
      res.cookie(cookieName, token, {
        httpOnly: true,
        sameSite: "lax",
        secure,
        path: "/",
        maxAge: 15552000000,
      });
      actor = repo.identify(token);
    }
    const id = actor || "";
    res.json(entries.map((doc) => ({ ...doc, ...repo.summary(doc.id, id) })));
  });
  app.put("/api/documents/:id/feedback", express.json({ limit: "1kb" }), (req, res) => {
    const actor = cookie(req);
    const origin = req.get("origin");
    if (
      !actor ||
      req.get("sec-fetch-site") === "cross-site" ||
      (secure
        ? origin !== (frontend || `https://${req.get("host")}`)
        : origin && origin !== `https://${req.get("host")}` && origin !== `http://${req.get("host")}`)
    )
      return res.sendStatus(403);
    const { id } = req.params;
    if (!entries.some((d) => d.id === id)) return res.sendStatus(404);
    const data = feedback.safeParse(req.body);
    if (!data.success) return res.sendStatus(400);
    res.json(repo.write(id, actor, data.data));
  });
  app.use("/api", (_req, res) => res.sendStatus(404));
  app.get("/pdf/:file", (req, res) => {
    const entry = entries.find((d) => d.filePath === req.params.file);
    if (!entry) return res.sendStatus(404);
    res.set("Content-Security-Policy", "default-src 'none'; sandbox");
    res.sendFile(resolve(folder, entry.filePath));
  });
  const errorHandler: express.ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    res.sendStatus([400, 403, 404, 413].includes(error.status) ? error.status : 500);
  };
  app.use(errorHandler);
  return app;
}
