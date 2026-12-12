import Papa from "papaparse";
import {
  resultSchemas,
  validateResults,
} from "../../features/prediction/results";
import { csvUrl } from "./paths";
import { loadCommercial } from "../../features/analysis/commercialLoader";
import { defaults } from "../../utils/financial/engine";
import type { Catalog, Cell, Row } from "../../types/data";

const schemas: Record<string, string[]> = {
  preferencias_paquetes: [
    "ciudad",
    "categoria",
    "conteo",
    "base",
    "precio",
    "duracion",
  ],
  indicadores_regionales: ["ciudad", "indicador", "valor", "unidad"],
  parametros_regionales: [
    "ciudad",
    "centro_comercial",
    "visitantes_diarios",
    "transeuntes_diarios",
    "conversion",
  ],
  modelos_predictivos: ["ciudad", "modelo", "estado"],
  sensibilidad_precios: ["ciudad", "precio_referencia", "elasticidad"],
  comportamiento_consumidor: ["ciudad", "grupo", "categoria", "conteo", "base"],
  preferencias_diseno: ["ciudad", "grupo", "categoria", "conteo", "base"],
  voz_consumidor: ["ciudad", "grupo", "categoria", "conteo", "base"],
};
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
  const seen = new Set<string>();
  const datasets = await Promise.all(
    manifest
      // Response text is loaded on demand only by Voz del consumidor.
      .filter(
        (m) =>
          m.id !== "voz_consumidor_detalle" &&
          (scope === "all" || String(m.ruta).startsWith("analysis/")),
      )
      .map(async (m) => {
        const id = String(m.id);
        if (seen.has(id))
          throw new Error(`Identificador duplicado en catálogo: ${id}.`);
        seen.add(id);
        const path = String(m.ruta);
        if (!/^(analysis|prediction)\/[a-z0-9_-]+\.csv$/.test(path))
          throw new Error("Ruta de CSV no permitida.");
        if (m.modo !== "demo" && m.modo !== "real")
          throw new Error("El modo del catálogo debe ser demo o real.");
        const required = schemas[id] ?? [
          "ciudad",
          "categoria",
          "conteo",
          "base",
        ];
        const rows = parseCsv(
          await read(
            `${csvUrl(path)}?v=${encodeURIComponent(String(m.version))}`,
          ),
          required,
        );
        rows.forEach((row) => {
          if (!row.ciudad || typeof row.ciudad !== "string")
            throw new Error(`${id}: ciudad vacía.`);
          if ("conteo" in row) {
            const count = numberCell(row.conteo),
              base = numberCell(row.base);
            if (count < 0 || base <= 0 || count > base)
              throw new Error(`${id}: conteo o base fuera de rango.`);
          }
          if (id === "indicadores_regionales") {
            const value = row.valor;
            if (
              typeof value === "number" &&
              (!Number.isFinite(value) ||
                value < 0 ||
                (row.unidad === "porcentaje" && value > 100))
            )
              throw new Error(`${id}: indicador fuera de rango.`);
          }
          if (id === "parametros_regionales") {
            Object.keys(defaults).forEach((key) => {
              if (row[key] !== null && row[key] !== undefined)
                numberCell(row[key]);
            });
            const visitors = numberCell(row.visitantes_diarios),
              passers = numberCell(row.transeuntes_diarios),
              conversion = numberCell(row.conversion);
            if (
              visitors < 0 ||
              passers < 0 ||
              passers > visitors ||
              conversion < 0 ||
              conversion > 100 ||
              !row.centro_comercial
            )
              throw new Error(
                `${id}: revisa visitantes, centro comercial y conversión.`,
              );
          }
          if (id === "sensibilidad_precios") {
            if (
              numberCell(row.precio_referencia) <= 0 ||
              (row.elasticidad !== null &&
                (numberCell(row.elasticidad) < -5 ||
                  numberCell(row.elasticidad) > 0))
            )
              throw new Error(`${id}: sensibilidad inválida.`);
          }
        });
        return [
          id,
          {
            id,
            version: String(m.version),
            mode: m.modo,
            source: String(m.fuente),
            rows,
          },
        ] as const;
      }),
  );
  const catalog = Object.fromEntries(datasets);
  Object.assign(catalog, await loadCommercial(scope === "all"));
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
