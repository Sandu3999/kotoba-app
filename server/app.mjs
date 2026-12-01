import { createServer } from "node:http";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { resolve, extname, sep } from "node:path";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".bcmap": "application/octet-stream",
  ".pfb": "application/octet-stream",
  ".ttf": "font/ttf",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
};
/** Node server for local/self-hosted production; extend /api here when adding a database. */
export function createApp({ directory = resolve("dist") } = {}) {
  const root = resolve(directory);
  return createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://localhost").pathname;
      if (pathname === "/api/health") {
        res.writeHead(200, { "content-type": "application/json" });
        res.end(
          JSON.stringify({
            status: "ok",
            app: "kotoba",
            version: "2.0.0",
            storage: "browser-indexeddb",
          }),
        );
        return;
      }
      if (!["GET", "HEAD"].includes(req.method)) {
        res.writeHead(405, { allow: "GET, HEAD" });
        res.end();
        return;
      }
      const decoded = decodeURIComponent(pathname);
      let path = resolve(root, "." + decoded);
      if (path !== root && !path.startsWith(root + sep)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
      }
      if (path === root || decoded.endsWith("/"))
        path = resolve(path, "index.html");
      let info;
      try {
        info = await stat(path);
      } catch {
        if (extname(decoded)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        path = resolve(root, "index.html");
        info = await stat(path);
      }
      if (!info.isFile()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      res.writeHead(200, {
        "content-type": types[extname(path)] || "application/octet-stream",
        "content-length": info.size,
        "x-content-type-options": "nosniff",
        "cache-control":
          extname(path) === ".html" ? "no-cache" : "public, max-age=3600",
      });
      if (req.method === "HEAD") {
        res.end();
        return;
      }
      createReadStream(path)
        .on("error", () => res.destroy())
        .pipe(res);
    } catch (error) {
      res.writeHead(error instanceof URIError ? 400 : 500);
      res.end("Request failed");
    }
  });
}
