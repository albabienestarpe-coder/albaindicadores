import { describe, it, expect, vi, afterEach } from "vitest";
import { parseCsv, serializeRows, loadCatalog } from "../src/services/csv";
import { fixtureCsv } from "./helpers/catalog";
import {
  blankCriteria,
  decisionCriteriaFromCSV,
  reportAlternative,
} from "../src/features/strategy/data";
import { economicCompliance } from "../src/features/strategy/economicRules";
import { simpleExpenseDraft } from "../src/features/prediction/simpleExpenses";
afterEach(() => vi.unstubAllGlobals());
async function catalog() {
  vi.stubGlobal("fetch", async (u: string) => {
    let text = fixtureCsv(u);
    if (u.includes("gastos_prediccion.csv")) {
      const rows = parseCsv(text).map((r) =>
        r.mall_id === "ARE"
          ? {
              ...r,
              gasto_inicial: 300000,
              gasto_mensual: 10000,
              trafico_frente_diario: 500,
              conversion_pago: 10,
              dias_mes: 30,
              crecimiento_mensual: 0,
              mes_inicio: "2026-12",
              horizonte_meses: 12,
              plan_referencia: "Calma",
              gastos_completos_confirmados: true,
              depreciacion_mensual_pen: 0,
              validacion_operativa_confirmada: true,
              condiciones_comerciales_confirmadas: true,
            }
          : r,
      );
      text = serializeRows(rows);
    }
    return new Response(text);
  });
  return loadCatalog();
}
describe("datos y criterios leídos de CSV", () => {
  it("resuelve el módulo desde el CSV sin abrir su formulario ni convertir los parciales en totales", async () => {
    const c = await catalog(),
      a = reportAlternative(c, "Arequipa", "M-952");
    expect(a.model!.result.investment).toBe(300000);
    expect(a.first!.revenue).toBe(18000);
    expect(a.first!.net).toBe(8000);
    expect(a.model!.result.roi).toBe(32);
    expect(a.margin).toBeCloseTo(44.4444);
    expect(a.model!.result.payback).toBeNull();
    expect(a.reviewFromCSV.operations).toBe(true);
    const override = {
      ...a.draft,
      values: { ...a.draft.values, trafico_frente_diario: 700 },
    };
    expect(
      simpleExpenseDraft(c, "ARE", "M-952", override, "2026-12").values
        .trafico_frente_diario,
    ).toBe(700);
    expect(
      reportAlternative(c, "Arequipa", "M-952", override).reviewFromCSV
        .operations,
    ).toBe(false);
  });
  it("calcula cumplimiento de metas, no probabilidad; no cuenta lo desconocido como incumplido", async () => {
    const c = await catalog();
    for (const [campo, valor] of [
      ["margen_minimo_pct", 20],
      ["roi_objetivo_pct", 30],
      ["recuperacion_max_meses", 12],
    ] as const)
      c.entradas_simulador.rows.push({
        campo,
        valor,
        unidad: "",
        estado: "propuesto",
      });
    const a = reportAlternative(c, "Arequipa", "M-952");
    expect(a.economicCompliance.score).toBeCloseTo(200 / 3);
    expect(a.economicCompliance.checks.map((v) => v.pass)).toEqual([
      true,
      true,
      false,
    ]);
    expect(a.economicCompliance.confirmed).toBe(false);
    c.entradas_simulador.rows.find(
      (r) => r.campo === "recuperacion_max_meses",
    )!.valor = 36;
    expect(economicCompliance(c, a.model).score).toBeNull();
  });
  it("carga pesos y metas; solo el estado confirmado acepta la política y nunca participa branding", async () => {
    const c = await catalog();
    for (const [campo, valor] of [
      ["peso_comercial_pct", 40],
      ["peso_economico_pct", 60],
      ["intencion_minima_pct", 50],
      ["roi_objetivo_pct", 30],
    ] as const)
      c.entradas_simulador.rows.push({
        campo,
        valor,
        unidad: "porcentaje",
        estado: "propuesto",
      });
    let criteria = decisionCriteriaFromCSV(c, blankCriteria());
    expect(criteria.commerce).toBe("40");
    expect(criteria.economics).toBe("60");
    expect(criteria.brand).toBe("");
    expect(criteria.accepted).toBe(false);
    for (const r of c.entradas_simulador.rows)
      if (
        [
          "peso_comercial_pct",
          "peso_economico_pct",
          "intencion_minima_pct",
          "roi_objetivo_pct",
        ].includes(String(r.campo))
      )
        r.estado = "confirmado";
    criteria = decisionCriteriaFromCSV(c, blankCriteria());
    expect(criteria.accepted).toBe(true);
    expect(
      decisionCriteriaFromCSV(c, { ...criteria, commerce: "20" }).commerce,
    ).toBe("20");
  });
});
