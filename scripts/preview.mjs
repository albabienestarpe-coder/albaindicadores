// Local-only static preview of Next.js export; no application backend.
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { resolve, extname, sep, basename, dirname } from "node:path";
const root = resolve("out");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://localhost");
    let path = resolve(root, "." + decodeURIComponent(url.pathname));
    if (path !== root && !path.startsWith(root + sep)) {
      res.writeHead(403);
      res.end();
      return;
    }
    let info = await stat(path).catch(() => null);
    // Next exports nested segment payloads in folders while its client requests
    // flattened __next.*.txt URLs. Match the generated files for local preview.
    if (!info) {
      const segment = basename(path).match(/^(__next\.[^.]+)\.(.+)\.txt$/);
      if (segment) {
        path =
          resolve(dirname(path), segment[1], ...segment[2].split(".")) + ".txt";
        info = await stat(path);
      }
    }
    if (!info) throw new Error("Archivo no encontrado");
    if (info.isDirectory()) path = resolve(path, "index.html");
    const body = await readFile(path);
    res.writeHead(200, {
      "Content-Type": url.searchParams.has("_rsc")
        ? "text/x-component; charset=utf-8"
        : (mime[extname(path)] ?? "application/octet-stream"),
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    res.end(body);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Archivo no disponible. Ejecuta npm run build antes de iniciar.");
  }
});
server.listen(Number(process.env.PORT ?? 3000), "127.0.0.1", () =>
  console.log(`Alba Bienestar: http://127.0.0.1:${process.env.PORT ?? 3000}`),
);
