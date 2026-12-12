import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { privateDatasets } from "@/services/csv/paths";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request: Request, {params}: {params: Promise<{path: string[]}>}) {
  const {path} = await params;
  if (path.length !== 2 || !["analysis", "prediction"].includes(path[0]) || !/^[a-z_]+\.csv$/.test(path[1]) || !privateDatasets.has(path[1].slice(0,-4)))
    return new Response("Archivo no disponible", {status:404});
  try {
    const body = await readFile(join(process.cwd(), "data", "private", ...path));
    return new Response(body, {headers:{"Content-Type":"text/csv; charset=utf-8", "Cache-Control":"private, no-store", "X-Content-Type-Options":"nosniff", "X-Robots-Tag":"noindex, nofollow"}});
  } catch { return new Response("Archivo no disponible", {status:404}); }
}
