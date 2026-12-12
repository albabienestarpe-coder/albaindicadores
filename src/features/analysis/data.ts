import type { Catalog, Cell, Row } from "../../types/data";
import { filterCity, numberCell } from "../../services/csv";
export type AnalysisCategory = {
  name: string;
  count: number;
  base: number;
  value: number;
  ambiguous: boolean;
  row: Row;
};
export type Question = {
  dataset: string;
  group: string;
  rows: Row[];
  data: AnalysisCategory[];
  bases: number[];
  multiple: boolean;
};
export function optionalNumber(value: Cell | undefined): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^[-+]?\d+(\.\d+)?$/.test(value.trim()))
    return Number(value);
  return null;
}
export function metricRow(
  catalog: Catalog,
  site: string,
  id: string,
): Row | undefined {
  return catalog.indicadores_regionales?.rows.find(
    (r) => r.ciudad === site && r.indicador === id,
  );
}
export function metric(
  catalog: Catalog,
  site: string,
  id: string,
): number | null {
  return optionalNumber(metricRow(catalog, site, id)?.valor);
}
export function analysisSites(catalog: Catalog): string[] {
  return [
    ...new Set([
      ...(catalog.indicadores_regionales?.rows ?? []).map((r) =>
        String(r.ciudad),
      ),
      ...(catalog.centros_comerciales?.rows ?? []).map(
        (r) =>
          (
            ({ BEL: "Lima Bellavista", COM: "Lima Comas" }) as Record<
              string,
              string
            >
          )[String(r.mall_id)] ?? String(r.ciudad),
      ),
    ]),
  ].sort((a, b) => a.localeCompare(b, "es"));
}
/** Shared word prefixes group filter labels only; original identifiers always
 * select independent rows. No location is merged for statistical purposes. */
export function locationGroups(
  sites: string[],
): { city: string; sites: string[] }[] {
  const buckets = new Map<string, string[]>();
  for (const site of sites) {
    const first = site.split(/\s+/)[0];
    buckets.set(first, [...(buckets.get(first) ?? []), site]);
  }
  return [...buckets.values()].map((values) => {
    const words = values[0].split(/\s+/);
    let length = words.length;
    for (const value of values) {
      const other = value.split(/\s+/);
      length = Math.min(length, other.length);
      for (let i = 0; i < length; i++)
        if (words[i] !== other[i]) {
          length = i;
          break;
        }
    }
    return {
      city: values.length > 1 ? words.slice(0, length).join(" ") : values[0],
      sites: values,
    };
  });
}
export function isAmbiguous(value: string): boolean {
  return /ambigu|sin\s+n[uú]mero|no\s+(identificad|especificad)|sin\s+(identificar|especificar)/iu.test(
    value,
  );
}
export function question(
  catalog: Catalog,
  site: string,
  dataset: string,
  group?: string,
): Question {
  const rows = filterCity(catalog[dataset]?.rows ?? [], site).filter(
    (r) => group === undefined || String(r.grupo ?? "") === group,
  );
  const data = rows.map((row) => {
    const count = numberCell(row.conteo),
      base = numberCell(row.base),
      name = String(row.categoria);
    return {
      name,
      count,
      base,
      value: (count / base) * 100,
      ambiguous: isAmbiguous(name),
      row,
    };
  });
  return {
    dataset,
    group: group ?? "",
    rows,
    data,
    bases: [...new Set(data.map((d) => d.base))],
    multiple: rows.some(
      (r) =>
        r.seleccion_multiple === true ||
        String(r.seleccion_multiple).toLowerCase() === "true",
    ),
  };
}
export function questions(
  catalog: Catalog,
  site: string,
  dataset: string,
): Question[] {
  const groups = [
    ...new Set(
      filterCity(catalog[dataset]?.rows ?? [], site).map((r) =>
        String(r.grupo ?? ""),
      ),
    ),
  ];
  return groups.map((group) => question(catalog, site, dataset, group));
}
export const categories = (
  catalog: Catalog,
  site: string,
  dataset: string,
  group?: string,
) => question(catalog, site, dataset, group).data;
export function normalizeLabel(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[.\s]+$/g, "")
    .trim();
}
export function isPositive(name: string) {
  return /^(definitivamente|probablemente) si$/.test(normalizeLabel(name));
}
export function rate(
  q: Question,
  predicate: (name: string) => boolean,
): number | null {
  if (q.bases.length !== 1 || !q.data.length) return null;
  return (
    (q.data.filter((d) => predicate(d.name)).reduce((n, d) => n + d.count, 0) /
      q.bases[0]) *
    100
  );
}
export function baseLabel(q: Question): string {
  if (!q.data.length) return "Sin respuestas disponibles";
  return q.bases.length === 1
    ? `Base de la pregunta: ${q.bases[0].toLocaleString("es-PE")} respuestas`
    : "Bases distintas por alternativa · consulta el detalle";
}
export function preferred(q: Question): string | null {
  if (!q.data.length) return null;
  const max = Math.max(...q.data.map((d) => d.count));
  if (max === 0) return null;
  return q.data
    .filter((d) => d.count === max)
    .map((d) => d.name)
    .join(" / ");
}
export const tableRows = (data: AnalysisCategory[]) =>
  data.map((d) => ({
    Alternativa: d.name,
    Respuestas: d.count,
    Base: d.base,
    "Porcentaje (%)": Math.round(d.value * 100) / 100,
    Observación: d.ambiguous
      ? "Opción ambigua: no asignada a una propuesta"
      : "",
  }));
export const humanize = (name: string) =>
  name.replaceAll("_", " ").replace(/^./, (c) => c.toUpperCase());
export const groupTitles: Record<string, string> = {
  frecuencia: "Frecuencia de visita",
  permanencia: "Tiempo en el centro comercial",
  motivo: "Motivos de visita",
  estres: "Cansancio o estrés",
  momento: "Momento preferido para una pausa",
  factores: "Factores de compra",
  precio: "Preferencias de precio",
  duracion: "Preferencias de duración",
  paquete: "Combinaciones de precio y duración",
  interes: "Interés en el servicio",
  intencion: "Intención de consumo",
  aceptacion: "Aceptación del concepto",
  diferenciacion: "Diferenciación de la propuesta",
  identidad: "Identidad visual",
  logo: "Preferencia de logotipo",
  sillon: "Modelo de sillón",
  isla: "Diseño de la isla",
  cantidad: "Cantidad de sillones",
  distribucion: "Distribución del espacio",
  elementos: "Elementos visuales",
  ubicacion: "Ubicación preferida",
  necesidades: "Necesidades expresadas",
  expectativas: "Expectativas del servicio",
  fidelizacion: "Factores de fidelización",
};
export const indicatorTitles: Record<string, string> = {
  registros: "Registros del estudio",
  validas: "Respuestas válidas de referencia",
  interes: "Interés en el servicio",
  aceptacion: "Intención positiva de consumo",
  precio: "Precio preferido publicado",
  duracion: "Duración preferida publicada",
  aceptacion_concepto: "Aceptación del concepto",
  registros_concepto: "Registros del concepto",
};
export function indicatorValue(row: Row): string {
  const value = optionalNumber(row.valor);
  if (value === null)
    return row.valor === null ? "No disponible" : String(row.valor);
  const formatted = new Intl.NumberFormat("es-PE", {
    maximumFractionDigits: 2,
  }).format(value);
  return row.unidad === "porcentaje"
    ? `${formatted} %`
    : row.unidad === "PEN"
      ? `S/ ${formatted}`
      : row.unidad === "minutos"
        ? `${formatted} min`
        : `${formatted}${row.unidad === "respuestas" ? " respuestas" : row.unidad ? ` ${row.unidad}` : ""}`;
}
