import { readdir } from "node:fs/promises";
import path from "node:path";
import { groupTitles } from "@/features/analysis/data";
import { designGroups, designAssetUrl } from "@/features/analysis/designAssets";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET() {
  const entries = await Promise.all(
    designGroups.map(async (group) => {
      const directory = path.join(
        process.cwd(),
        "public",
        "data",
        "Diseño e infraestructura",
        groupTitles[group],
      );
      let files: string[] = [];
      try {
        files = await readdir(directory);
      } catch (e) {
        if ((e as NodeJS.ErrnoException).code !== "ENOENT") throw e;
      }
      const assets = files
        .filter((f) => /^\d+\.(png|jpe?g|webp)$/i.test(f))
        .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
        .map((file) => ({
          number: Number(file.split(".")[0]),
          name: `Opción ${Number(file.split(".")[0])}`,
          url: designAssetUrl(group, file),
        }));
      return [group, assets];
    }),
  );
  return Response.json(Object.fromEntries(entries), {
    headers: { "Cache-Control": "no-store" },
  });
}
