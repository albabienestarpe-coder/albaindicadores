import type { Catalog, Cell, Row } from "@/types/data";
import { rows, surveyMall } from "@/features/analysis/commercialData";

const present = (v: Cell | undefined) =>
  v !== null && v !== undefined && v !== "";
const normalize = (v: Cell | undefined) =>
  String(v ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
/** Exact location joins only; a mall observation is never a module observation. */
export function scopeScore(
  c: Catalog,
  row: Row,
  mall: string,
  moduleId: string,
): number | null {
  const location = rows(c, "centros_comerciales").find(
    (r) => r.mall_id === mall,
  );
  const cities = [
    location?.ciudad,
    ...Object.entries(surveyMall)
      .filter(([, id]) => id === mall)
      .map(([city]) => city),
  ].map(normalize);
  let score = 0;
  if (present(row.ciudad)) {
    if (!cities.includes(normalize(row.ciudad))) return null;
    score = 10;
  }
  if (present(row.centro_comercial)) {
    if (
      normalize(row.centro_comercial) !== normalize(location?.centro_comercial)
    )
      return null;
    score = 20;
  }
  if (present(row.mall_id) && row.mall_id !== "ALL") {
    if (row.mall_id !== mall) return null;
    score = 20;
  }
  if (present(row.modulo_id)) {
    if (row.modulo_id !== moduleId) return null;
    if (
      (!present(row.mall_id) || row.mall_id === "ALL") &&
      rows(c, "ubicaciones_comerciales").filter((r) => r.modulo_id === moduleId)
        .length !== 1
    )
      return null;
    score = 30;
  }
  return score;
}
export function scopedDefinitions(
  c: Catalog,
  id: string,
  field: string,
  mall: string,
  moduleId: string,
): Row[] {
  const ranked = rows(c, id)
    .map((row) => ({ row, score: scopeScore(c, row, mall, moduleId) }))
    .filter((r): r is { row: Row; score: number } => r.score !== null)
    .sort((a, b) => b.score - a.score);
  const selected = new Map<string, Row>();
  for (const { row } of ranked)
    if (!selected.has(String(row[field])))
      selected.set(String(row[field]), row);
  return [...selected.values()];
}
export type DocumentValue = {
  value: Cell;
  unit?: string;
  source: string;
  column: string;
  status: string;
  description: string;
};
type Candidate = DocumentValue & { rank: number };
const regionalColumns: Record<string, string[]> = {
  trafico_frente_diario: ["transeuntes_diarios", "passers"],
  conversion_pago: ["conversion"],
  horas_dia: ["horas_dia", "hours"],
  dias_mes: ["dias_mes", "days"],
  limpieza_min: ["limpieza_min", "cleaning"],
  sillones: ["sillones", "chairs"],
  personal_mensual: ["personal_mensual", "staff"],
  energia_agua: ["energia_agua", "electricity"],
  mantenimiento: ["mantenimiento", "maintenance"],
  marketing: ["marketing"],
  seguros_otros: ["seguros_otros"],
  costo_variable_sesion: ["costo_variable_sesion", "variable"],
  comision_pago: ["comision_pago", "commission"],
  importacion_transporte: ["importacion_transporte", "transport"],
  acondicionamiento: ["acondicionamiento", "infrastructure"],
  capital_trabajo: ["capital_trabajo"],
  vida_util_meses: ["vida_util_meses"],
  tasa_impuesto: ["tasa_impuesto", "tax"],
  igv: ["igv"],
  intereses_mensuales: ["intereses_mensuales"],
  crecimiento_mensual: ["crecimiento_mensual", "growth"],
  disponibilidad: ["disponibilidad", "availability"],
};
export function parameterDocument(
  c: Catalog,
  key: string,
  mall: string,
  moduleId: string,
): DocumentValue | null {
  const candidates: Candidate[] = [];
  const collect = (
    id: string,
    accept: (r: Row) => boolean,
    column: string,
    weight: number,
    estimated = false,
  ) => {
    const dataset = c[id];
    if (!dataset || dataset.mode === "demo") return;
    for (const r of dataset.rows) {
      const score = scopeScore(c, r, mall, moduleId);
      if (
        score === null ||
        !accept(r) ||
        !present(r[column]) ||
        /demo|ejemplo/i.test(String(r.estado ?? ""))
      )
        continue;
      candidates.push({
        value: r[column],
        unit: typeof r.unidad === "string" ? r.unidad : undefined,
        source: `${id}.csv`,
        column:
          column === "valor" ? `valor (${r.campo ?? r.parametro})` : column,
        status: estimated ? "Estimado" : String(r.estado ?? "Documentado"),
        description: `Precargado desde ${id}.csv, columna ${column}, para ${score >= 30 ? "este módulo" : score >= 10 ? "esta sede" : "el plan general"}. Puedes editarlo sin modificar el CSV.`,
        rank: score * 10 + weight,
      });
    }
  };
  collect("entradas_simulador", (r) => r.campo === key, "valor", 3);
  const investmentKey = key.startsWith("investment:")
    ? key.slice(11)
    : key === "sillones"
      ? "sillones_isla"
      : key;
  collect(
    "parametros_inversion",
    (r) => r.parametro === investmentKey,
    "valor",
    1,
    true,
  );
  // Physical estimates belong to the exact observed module, not another module
  // in the same mall. They take precedence over the generic island plan.
  if (key === "sillones")
    collect(
      "observacion_sedes",
      (r) => r.mall_id === mall && r.modulo_id === moduleId,
      "sillones_estimados",
      2,
      true,
    );
  for (const column of regionalColumns[key] ?? [key])
    collect("parametros_regionales", () => true, column, 2);
  if (!candidates.length) return null;
  candidates.sort((a, b) => b.rank - a.rank);
  const best = candidates.filter((r) => r.rank === candidates[0].rank);
  if (
    new Set(best.map((r) => JSON.stringify([r.value, r.unit ?? ""]))).size > 1
  )
    return {
      value: null,
      source: [...new Set(best.map((r) => r.source))].join("; "),
      column: [...new Set(best.map((r) => r.column))].join("; "),
      status: "Por confirmar",
      description:
        "Hay valores documentales contradictorios con la misma prioridad. Confirma el valor para este escenario.",
    };
  return best[0];
}
