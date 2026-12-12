import { groupTitles } from "./data";
export const designGroups = [
  "identidad",
  "logo",
  "sillon",
  "isla",
  "cantidad",
  "distribucion",
  "elementos",
  "ubicacion",
] as const;
export type DesignAsset = { number: number; name: string; url: string };
export type DesignAssets = Record<string, DesignAsset[]>;
export function designAssetUrl(group: string, file: string) {
  return (
    "/data/" +
    ["Diseño e infraestructura", groupTitles[group], file]
      .map(encodeURIComponent)
      .join("/")
  );
}
let pending: Promise<DesignAssets> | null = null;
export function loadDesignAssets(): Promise<DesignAssets> {
  if (!pending)
    pending = fetch("/api/design-assets", { cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) throw new Error("No pudimos leer el catálogo de imágenes.");
        return (await r.json()) as DesignAssets;
      })
      .catch((e) => {
        pending = null;
        throw e;
      });
  return pending;
}
