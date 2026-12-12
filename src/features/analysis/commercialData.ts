import type { Catalog, Row } from "../../types/data";
import { optionalNumber, question, isPositive, rate } from "./data";
// Correspondencia explícita; no fusiona sedes ni respuestas.
export const surveyMall: Record<string, string> = {
  Arequipa: "ARE",
  Cajamarca: "CAJ",
  Chiclayo: "CHI",
  Huancayo: "HUA",
  "Lima Bellavista": "BEL",
  "Lima Comas": "COM",
  Trujillo: "TRU",
};
export const rows = (c: Catalog, id: string) => c[id]?.rows ?? [];
export const mallFor = (c: Catalog, site: string) =>
  rows(c, "centros_comerciales").find((r) => r.mall_id === surveyMall[site]);
export function divide(a: unknown, b: unknown): number | null {
  return typeof a === "number" &&
    Number.isFinite(a) &&
    typeof b === "number" &&
    Number.isFinite(b) &&
    b > 0
    ? a / b
    : null;
}
export function traffic(r: Row) {
  const visits = optionalNumber(r.visitas_reportadas);
  // Sin fechas exactas no se calcula un promedio diario real.
  return {
    monthly:
      r.periodo === "mensual"
        ? visits
        : r.periodo === "anual"
          ? divide(visits, 12)
          : null,
    daily: null,
  };
}
export function locations(c: Catalog, mall?: string) {
  return rows(c, "ubicaciones_comerciales")
    .filter((r) => !mall || r.mall_id === mall)
    .map((r) => {
      const match = (v: Row) =>
        v.mall_id === r.mall_id && v.modulo_id === r.modulo_id;
      const condition = rows(c, "condiciones_comerciales").find(match);
      const observation = rows(c, "observacion_sedes").find(match);
      const area = optionalNumber(r.area_propuesta_m2),
        observed = optionalNumber(r.area_observada_m2);
      const dimensions =
        typeof r.largo_m === "number" && typeof r.ancho_m === "number"
          ? r.largo_m * r.ancho_m
          : null;
      const provisional =
        (area !== null &&
          observed !== null &&
          Math.abs(area - observed) > 0.01) ||
        (area !== null &&
          dimensions !== null &&
          Math.abs(area - dimensions) > 0.01) ||
        rows(c, "validaciones_documentales").some(
          (v) => v.mall_id === r.mall_id && v.campo === "area",
        );
      return {
        row: r,
        condition,
        observation,
        provisional,
        cost: divide(condition?.renta_minima_pen, area),
      };
    });
}
export function globalIntent(c: Catalog) {
  const sites = [
    ...new Set(rows(c, "intencion_consumo").map((r) => String(r.ciudad))),
  ];
  let base = 0,
    count = 0;
  for (const site of sites) {
    const q = question(c, site, "intencion_consumo", "intencion");
    if (rate(q, isPositive) === null) continue;
    base += q.bases[0];
    count += q.data
      .filter((d) => isPositive(d.name))
      .reduce((n, d) => n + d.count, 0);
  }
  return { base, count, value: base ? (count / base) * 100 : null };
}
export function competitorBrands(c: Catalog, mall?: string) {
  return new Set(
    rows(c, "competencia")
      .filter(
        (r) =>
          (!mall || r.mall_id === mall) &&
          typeof r.puntos_observados === "number" &&
          r.puntos_observados > 0 &&
          !/sin nombre/i.test(String(r.competidor)),
      )
      .map((r) => String(r.competidor)),
  ).size;
}
