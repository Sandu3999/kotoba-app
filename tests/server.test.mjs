import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../server/app.mjs";
test("Node production server serves React and PDF worker with correct MIME types", async () => {
  const directory = await mkdtemp(join(tmpdir(), "kotoba-server-"));
  await mkdir(join(directory, "vendor/pdfjs"), { recursive: true });
  await writeFile(join(directory, "index.html"), '<div id="root"></div>');
  await writeFile(join(directory, "vendor/pdfjs/pdf.worker.min.mjs"), 'export {};');
  await writeFile(join(directory, "manifest.webmanifest"), '{}');
  await writeFile(join(directory, "memory.webp"), 'image fixture');
  await writeFile(join(directory, 'word-list-2.pdf'), '%PDF-1.7');
  const server = createApp({ directory });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const url = "http://127.0.0.1:" + server.address().port;
  try {
    const health = await (await fetch(url + "/api/health")).json();
    assert.equal(health.status, "ok");
    const html = await fetch(url + "/");
    assert.equal(html.status, 200);
    assert.match(await html.text(), /id="root"/);
    const worker = await fetch(url + "/vendor/pdfjs/pdf.worker.min.mjs", {
      method: "HEAD",
    });
    assert.match(worker.headers.get("content-type"), /javascript/);
    const manifest = await fetch(url + "/manifest.webmanifest");
    assert.match(manifest.headers.get("content-type"), /application\/manifest\+json/);
    const picture = await fetch(url + "/memory.webp", { method: "HEAD" });
    assert.equal(picture.headers.get("content-type"), "image/webp");
    const sourcePdf = await fetch(url + "/word-list-2.pdf", { method: "HEAD" });
    assert.equal(sourcePdf.headers.get("content-type"), "application/pdf");
    const missing = await fetch(url + "/missing.js");
    assert.equal(missing.status, 404);
  } finally {
    await new Promise((r) => server.close(r));
    await rm(directory, { recursive: true, force: true });
  }
});
