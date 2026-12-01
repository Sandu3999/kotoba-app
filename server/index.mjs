import { fileURLToPath } from "node:url";
import { createApp } from "./app.mjs";
const port = Number(process.env.PORT || 3000),
  host = process.env.HOST || "127.0.0.1";
const app = createApp({
  directory: fileURLToPath(new URL("../dist/", import.meta.url)),
});
app.listen(port, host, () =>
  console.log(`Kotoba server: http://${host}:${port}`),
);
