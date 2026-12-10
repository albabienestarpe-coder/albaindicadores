import type { Catalog, Row } from "../../types/data";
import { numberCell, parseCsv } from "../../services/csv";
export type VoiceResponse = {
  text: string;
  count: number;
  base: number;
  percentage: number;
};
export function voiceResponses(
  rows: Row[],
  site: string,
  group: string,
  category: string,
  search = "",
): VoiceResponse[] {
  const normalize = (s: string) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  return rows
    .filter(
      (r) =>
        r.ciudad === site &&
        r.grupo === group &&
        String(r.categoria) === category,
    )
    .map((r) => ({
      text: String(r.respuesta),
      count: numberCell(r.conteo),
      base: numberCell(r.base_categoria),
      percentage: (numberCell(r.conteo) / numberCell(r.base_categoria)) * 100,
    }))
    .filter((r) => normalize(r.text).includes(normalize(search.trim())))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text, "es"));
}
let pendingDetails: Promise<Row[]> | null = null;
export function loadVoiceDetails(): Promise<Row[]> {
  if (!pendingDetails)
    pendingDetails = readVoiceDetails().catch((error) => {
      pendingDetails = null;
      throw error;
    });
  return pendingDetails;
}
async function readVoiceDetails(): Promise<Row[]> {
  const read = async (path: string) => {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok)
      throw new Error(`No pudimos leer el detalle (${response.status}).`);
    return response.text();
  };
  const manifest = parseCsv(await read("/data/manifest.csv"), [
    "id",
    "ruta",
    "version",
  ]);
  const entry = manifest.find((r) => r.id === "voz_consumidor_detalle");
  if (!entry || entry.ruta !== "analysis/voz_consumidor_detalle.csv")
    throw new Error("El detalle de voz no está registrado en el catálogo.");
  const rows = parseCsv(
    await read(
      `/data/${entry.ruta}?v=${encodeURIComponent(String(entry.version))}`,
    ),
    [
      "ciudad",
      "grupo",
      "categoria",
      "respuesta",
      "conteo",
      "base_categoria",
      "base",
      "porcentaje_categoria",
    ],
  );
  for (const r of rows) {
    const count = numberCell(r.conteo),
      base = numberCell(r.base_categoria);
    if (
      !r.ciudad ||
      !r.grupo ||
      !r.categoria ||
      r.respuesta === null ||
      String(r.respuesta).trim() === "" ||
      count < 0 ||
      base <= 0 ||
      count > base
    )
      throw new Error(
        "Hay respuestas de detalle con campos o bases inválidos.",
      );
  }
  return rows;
}
export function voiceSource(catalog: Catalog) {
  return catalog.voz_consumidor?.source ?? "CSV del estudio";
}
