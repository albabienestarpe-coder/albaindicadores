import Papa from "papaparse";
import {
  resultSchemas,
  validateResults,
} from "../../features/prediction/results";
import type { Catalog, Cell, Row } from "../../types/data";
export const surveyDatasets = [
  "intencion_consumo",
  "preferencias_precios",
  "preferencias_duracion",
  "preferencias_paquetes",
  "comportamiento_consumidor",
  "preferencias_diseno",
  "voz_consumidor",
];
export function parseCsv(text: string, required: string[] = []): Row[] {
  if (!text.trim()) throw new Error("El archivo CSV está vacío.");
  const result = Papa.parse<Row>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    dynamicTyping: true,
    transformHeader: (h) => h.trim(),
    transform: (v) => v.trim(),
  });
  if (result.errors.length)
    throw new Error(`CSV inválido: ${result.errors[0].message}`);
  const missing = required.filter((key) => !result.meta.fields?.includes(key));
  if (missing.length)
    throw new Error(`Faltan columnas: ${missing.join(", ")}.`);
  if (!result.data.length) throw new Error("El archivo no contiene registros.");
  return result.data.map((row) =>
    Object.fromEntries(
      Object.entries(row).map(([k, v]) => [k, v === "" ? null : v]),
    ),
  );
}
export function numberCell(value: Cell | undefined): number {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  )
    throw new Error("Falta un valor numérico requerido.");
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`Valor numérico inválido: ${value}`);
  return n;
}
export function cities(catalog: Catalog): string[] {
  return [
    ...new Set(
      Object.values(catalog).flatMap((d) =>
        d.rows
          .map((r) => r.ciudad)
          .filter((c): c is string => typeof c === "string" && !!c),
      ),
    ),
  ].sort();
}
export function filterCity(rows: Row[], city: string): Row[] {
  return rows.filter((r) => r.ciudad === city);
}
export function serializeRows(rows: Row[]) {
  const fields = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return Papa.unparse(
    {
      fields,
      data: rows.map((row) => fields.map((field) => row[field] ?? "")),
    },
    { escapeFormulae: true },
  );
}
export function groupSum(
  rows: Row[],
  key: string,
  value: string,
): Map<string, number> {
  return rows.reduce((map, r) => {
    const label = String(r[key] ?? "Sin categoría");
    map.set(label, (map.get(label) ?? 0) + numberCell(r[value]));
    return map;
  }, new Map<string, number>());
}
async function read(path: string): Promise<string> {
  const response = await fetch(path, { cache: "no-store" });
  if (!response.ok)
    throw new Error(`No pudimos leer ${path} (${response.status}).`);
  return response.text();
}

export type CatalogScope = "all" | "analysis" | "prediction";
export async function loadCatalog(
  scope: CatalogScope = "all",
): Promise<Catalog> {
  if (scope === "prediction") return loadResults();
  const manifest = parseCsv(await read("/data/manifest.csv"), [
    "id",
    "ruta",
    "version",
    "modo",
    "fuente",
  ]);
  const selected = manifest.filter((m) =>
    surveyDatasets.includes(String(m.id)),
  );
  if (
    selected.length !== surveyDatasets.length ||
    new Set(selected.map((m) => m.id)).size !== surveyDatasets.length
  )
    throw new Error(
      "El manifiesto del estudio debe contener las siete fuentes de encuestas actuales.",
    );
  const entries = await Promise.all(
    selected.map(async (m) => {
      const id = String(m.id),
        path = String(m.ruta);
      if (path !== "analysis/" + id + ".csv" || m.modo !== "real")
        throw new Error("Fuente de encuesta no permitida: " + id);
      const rows = parseCsv(await read("/data/" + path), [
        "ciudad",
        "grupo",
        "categoria",
        "conteo",
        "base",
      ]);
      for (const row of rows) {
        const count = numberCell(row.conteo),
          base = numberCell(row.base);
        if (
          typeof row.ciudad !== "string" ||
          !row.ciudad ||
          count < 0 ||
          base <= 0 ||
          count > base
        )
          throw new Error("Conteo o base no valido en " + id);
      }
      return [
        id,
        {
          id,
          version: String(m.version),
          mode: "real" as const,
          source: String(m.fuente),
          rows,
        },
      ] as const;
    }),
  );
  const catalog = Object.fromEntries(entries);
  if (scope === "all") Object.assign(catalog, await loadResults());
  return catalog;
}
async function loadResults(): Promise<Catalog> {
  const entries = await Promise.all(
    Object.entries(resultSchemas).map(
      async ([id, required]) =>
        [
          id,
          {
            id,
            version: "Resultados publicados",
            mode: "real" as const,
            source: id + ".csv",
            rows: parseCsv(
              await read("/data/prediction/" + id + ".csv"),
              required,
            ),
          },
        ] as const,
    ),
  );
  const catalog = Object.fromEntries(entries);
  validateResults(catalog);
  return catalog;
}
