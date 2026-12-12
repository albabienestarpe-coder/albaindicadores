import type { Catalog, Row } from "@/types/data";

export const periods = [
  ["dia", "Por día"],
  ["mes", "Por mes"],
  ["anio", "Por año"],
] as const;
export type Period = (typeof periods)[number][0];
export const resultSchemas = {
  resultados_rentabilidad: [
    "seleccion_id",
    "sedes",
    "cantidad_sedes",
    "periodo",
    "sesiones",
    "ingresos_pen",
    "alquiler_pen",
    "sueldos_pen",
    "gastos_pen",
    "ganancia_operativa_pen",
    "capital_inicial_pen",
    "reserva_liquidez_pen",
    "recuperacion_meses",
    "recuperacion_dias",
  ],
  resultados_paquetes: [
    "sede_id",
    "sede",
    "periodo",
    "paquete",
    "precio_pen",
    "duracion_min",
    "participacion_pct",
    "sesiones",
    "ingresos_pen",
  ],
};
export const selectionId = (ids: string[]) =>
  [...new Set(ids)].sort((a, b) => Number(a) - Number(b)).join("-");
export const resultSites = (c: Catalog) =>
  (c.resultados_rentabilidad?.rows ?? [])
    .filter((r) => r.cantidad_sedes === 1 && r.periodo === "mes")
    .map((r) => ({ id: String(r.seleccion_id), name: String(r.sedes) }))
    .sort((a, b) => Number(a.id) - Number(b.id));
export const resultRecord = (c: Catalog, ids: string[], period: Period) =>
  c.resultados_rentabilidad?.rows.find(
    (r) => String(r.seleccion_id) === selectionId(ids) && r.periodo === period,
  );
export const packageRecords = (c: Catalog, id: string, period: Period) =>
  (c.resultados_paquetes?.rows ?? []).filter(
    (r) => String(r.sede_id) === id && r.periodo === period,
  );
export const comparableIndicators = [
  ["sesiones", "Clientes estimados (sesiones)", " sesiones"],
  ["ingresos_pen", "Ingresos", " S/"],
  ["gastos_pen", "Gastos", " S/"],
  ["ganancia_operativa_pen", "Ganancia operativa", " S/"],
  ["capital_inicial_pen", "Capital inicial", " S/"],
  ["recuperacion_meses", "Tiempo de recuperación", " meses"],
] as const;
export type ResultIndicator = (typeof comparableIndicators)[number][0];
export function comparisonRecords(
  c: Catalog,
  ids: string[],
  period: Period,
  indicator: ResultIndicator,
) {
  return (c.resultados_rentabilidad?.rows ?? [])
    .filter(
      (r) =>
        r.cantidad_sedes === 1 &&
        ids.includes(String(r.seleccion_id)) &&
        r.periodo === period &&
        typeof r[indicator] === "number",
    )
    .sort((a, b) =>
      indicator === "recuperacion_meses"
        ? Number(a[indicator]) - Number(b[indicator])
        : Number(b[indicator]) - Number(a[indicator]),
    );
}
export function validateResults(c: Catalog) {
  const sites = resultSites(c);
  if (sites.length !== 6 || sites.some((s, i) => s.id !== String(i + 1)))
    throw new Error(
      "Resultados: se requieren seis sedes individuales con identificadores del 1 al 6.",
    );
  const expected = new Set<string>();
  for (let mask = 1; mask < 64; mask++) {
    const ids = sites
      .filter((_, i) => (mask & (1 << i)) !== 0)
      .map((s) => s.id);
    for (const [p] of periods) expected.add(`${selectionId(ids)}|${p}`);
  }
  const rows = c.resultados_rentabilidad.rows;
  for (const r of rows) {
    const id = String(r.seleccion_id),
      key = `${id}|${r.periodo}`;
    if (
      !expected.delete(key) ||
      id !== selectionId(id.split("-")) ||
      r.cantidad_sedes !== id.split("-").length
    )
      throw new Error(`Resultados: combinación duplicada o inválida ${key}.`);
    validateNumbers(r, [
      "sesiones",
      "ingresos_pen",
      "alquiler_pen",
      "sueldos_pen",
      "gastos_pen",
      "ganancia_operativa_pen",
      "capital_inicial_pen",
      "reserva_liquidez_pen",
      "recuperacion_meses",
      "recuperacion_dias",
    ]);
    const names = id
      .split("-")
      .map((i) => sites.find((s) => s.id === i)!.name)
      .join(" + ");
    if (r.sedes !== names)
      throw new Error(`Resultados: nombres de sedes inconsistentes en ${id}.`);
  }
  if (expected.size)
    throw new Error(
      "Resultados: faltan combinaciones o periodos; se requieren 63 combinaciones con tres periodos.",
    );
  const packageKeys = new Set<string>();
  for (const r of c.resultados_paquetes.rows) {
    const key = `${r.sede_id}|${r.periodo}|${r.paquete}`;
    if (
      packageKeys.has(key) ||
      !sites.some((s) => s.id === String(r.sede_id) && s.name === r.sede) ||
      !periods.some(([p]) => p === r.periodo) ||
      !["Calma", "Conexión", "Alba"].includes(String(r.paquete))
    )
      throw new Error(`Paquetes: registro duplicado o inválido ${key}.`);
    packageKeys.add(key);
    validateNumbers(r, [
      "precio_pen",
      "duracion_min",
      "participacion_pct",
      "sesiones",
      "ingresos_pen",
    ]);
  }
  if (packageKeys.size !== 54)
    throw new Error("Paquetes: faltan registros de sede, periodo o paquete.");
}
function validateNumbers(r: Row, fields: string[]) {
  for (const key of fields)
    if (
      r[key] !== null &&
      (typeof r[key] !== "number" || !Number.isFinite(r[key]))
    )
      throw new Error(`Resultados: valor inválido en ${key}.`);
}
