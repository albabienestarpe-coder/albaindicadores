import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCatalog } from "../src/services/csv";
import { fixtureCsv } from "./helpers/catalog";
import { studySummary } from "../src/features/analysis/studySummary";
import { question, rate, isPositive } from "../src/features/analysis/data";
import { surveyMall } from "../src/features/analysis/commercialData";
import { blankDraft, type Draft } from "../src/features/prediction/resolver";
import { blankExpenses } from "../src/features/prediction/expenses";
import { prepareExpenseModel } from "../src/features/prediction/expenseModel";
import {
  blankReport,
  criteriaError,
  reportAlternative,
  reportSites,
  strategicDecision,
  type Alternative,
} from "../src/features/strategy/data";
afterEach(() => vi.unstubAllGlobals());
async function catalog() {
  vi.stubGlobal("fetch", async (u: string) => new Response(fixtureCsv(u)));
  return loadCatalog();
}
function scenario(initial = 10000): Draft {
  return {
    ...blankDraft(),
    values: {
      trafico_frente_diario: 500,
      conversion_pago: 10,
      dias_mes: 30,
      crecimiento_mensual: 0,
      mes_inicio: "2026-12",
    },
    expenses: {
      ...blankExpenses(),
      initialMode: "manual",
      monthlyMode: "manual",
      monthlyReviewed: true,
      taxCoverage: "included",
      values: {
        gasto_inicial: initial,
        gasto_mensual: 10000,
        depreciacion_mensual_pen: 200,
      },
    },
  };
}
async function alternatives() {
  const c = await catalog();
  return {
    c,
    items: reportSites.map((s, i) => {
      const moduleId = String(
        c.ubicaciones_comerciales.rows.find((r) => r.mall_id === surveyMall[s])!
          .modulo_id,
      );
      return reportAlternative(c, s, moduleId, scenario(10000 + i * 2000));
    }),
  };
}
function configured(items: Alternative[]) {
  const settings = blankReport();
  settings.criteria = {
    commerce: "1",
    brand: "1",
    economics: "1",
    minIntent: "0",
    minConcept: "0",
    roiTarget: "1000",
    scaleConfirmed: true,
    accepted: true,
  };
  for (const a of items)
    settings.reviews[a.key] = {
      signature: a.signature,
      documents: true,
      operations: true,
    };
  return settings;
}
describe("informe estratégico: reutilización, límites y decisión", () => {
  it("delimita seis sedes sin quitar Trujillo del catálogo ni mezclar módulos", async () => {
    const c = await catalog();
    expect(reportSites).toHaveLength(6);
    expect(reportSites).not.toContain("Trujillo");
    expect(c.centros_comerciales.rows.some((r) => r.mall_id === "TRU")).toBe(
      true,
    );
    const a = reportAlternative(c, "Cajamarca", "M-03"),
      b = reportAlternative(c, "Cajamarca", "M-08A");
    expect(a.location.condition?.renta_minima_pen).toBe(2500);
    expect(b.location.condition?.renta_minima_pen).toBe(3400);
    expect(a.cost.monthly.partial).toBeCloseTo(2500 + 2500 / 12);
    expect(b.cost.monthly.partial).toBeCloseTo(3400 + 3400 / 12);
    expect(a.key).not.toBe(b.key);
    expect(() => reportAlternative(c, "Cajamarca", "M-952")).toThrow();
  });
  it("reutiliza exactamente las bases y tasas de Análisis", async () => {
    const c = await catalog();
    for (const s of reportSites) {
      const r = studySummary(c, s);
      expect(r.positive).toBe(
        rate(question(c, s, "intencion_consumo", "intencion"), isPositive),
      );
      expect(r.highConcept).toBe(
        rate(question(c, s, "intencion_consumo", "aceptacion"), (n) =>
          ["4", "5"].includes(n),
        ),
      );
    }
  });
  it("comparte los resultados financieros y reacciona al mismo borrador", async () => {
    const c = await catalog(),
      d = scenario();
    const a = reportAlternative(c, "Arequipa", "M-952", d),
      m = prepareExpenseModel(c, "ARE", "M-952", d);
    expect(a.model!.result).toEqual(m.result);
    const changed = { ...d, values: { ...d.values, conversion_pago: 5 } };
    const b = reportAlternative(c, "Arequipa", "M-952", changed);
    expect(b.first!.net).toBe(-1000);
    expect(b.signature).not.toBe(a.signature);
    expect(b.viable).toBe(false);
    expect(d.values.conversion_pago).toBe(10);
  });
  it("no recomienda con parciales, metas o cobertura contable faltante", async () => {
    const c = await catalog(),
      a = reportAlternative(c, "Arequipa", "M-952");
    expect(a.model).toBeNull();
    expect(a.cost.initial.total).toBeNull();
    expect(a.viable).toBe(false);
    const d = scenario();
    d.expenses!.monthlyReviewed = false;
    expect(reportAlternative(c, "Arequipa", "M-952", d).viable).toBe(false);
    expect(
      reportAlternative(c, "Arequipa", "M-952", {
        ...scenario(),
        mode: "target",
      }).model,
    ).toBeNull();
    expect(strategicDecision([a], blankReport()).recommended).toEqual([]);
  });
  it("no inventa pesos ni usa branding para elegir sedes", async () => {
    const { items } = await alternatives();
    expect(criteriaError(blankReport().criteria)).toContain("pesos");
    const s = configured(items);
    s.criteria.accepted = false;
    expect(strategicDecision(items, s).recommended).toEqual([]);
    s.criteria.accepted = true;
    s.criteria.roiTarget = "0";
    expect(criteriaError(s.criteria)).toContain("positivo");
  });
  it("selecciona dos sedes dinámicamente con seis escenarios viables revisados", async () => {
    const { items } = await alternatives(),
      s = configured(items),
      d = strategicDecision(items, s);
    expect(d.pending).toBe("");
    expect(d.recommended).toHaveLength(2);
    expect(d.recommended[0].score).toBeGreaterThanOrEqual(
      d.recommended[1].score,
    );
    const first = d.recommended[0];
    const expected =
      (first.alternative.study.positive! +
        Math.min(100, (first.alternative.model!.result.roi! / 1000) * 100)) /
      2;
    expect(first.score).toBeCloseTo(expected);
    expect(strategicDecision(items.slice(0, 5), s).recommended).toEqual([]);
  });
  it("bloquea bases diferentes y confirmaciones caducadas", async () => {
    const { c, items } = await alternatives(),
      s = configured(items);
    const a = items[0];
    s.reviews[a.key].signature = "anterior";
    expect(strategicDecision(items, s).pending).toContain("confirmar");
    s.reviews[a.key].signature = a.signature;
    const replacement = reportAlternative(c, a.site, a.moduleId, {
      ...a.draft,
      months: 6,
    });
    const mixed = [replacement, ...items.slice(1)];
    expect(strategicDecision(mixed, s).pending).toContain("Alinea horizonte");
  });
  it("no fuerza una segunda sede cuando faltan dos viables ni rompe empates", async () => {
    const { items } = await alternatives(),
      s = configured(items);
    const nonviable = items.map((a, i) => ({ ...a, viable: i === 0 }));
    expect(strategicDecision(nonviable, s).pending).toContain("No hay dos");
    s.criteria.commerce = "0";
    s.criteria.brand = "0";
    s.criteria.economics = "1";
    s.criteria.roiTarget = "1";
    expect(strategicDecision(items, s).pending).toContain("empate");
  });
  it("no infiere datos faltantes ni sobrescribe las fuentes al consolidar", async () => {
    const { c, items } = await alternatives(),
      s = configured(items);
    const snapshot = JSON.stringify(c);
    const absent = items.map((a, i) =>
      i === 1 ? { ...a, study: { ...a.study, highConcept: null } } : a,
    );
    expect(strategicDecision(absent, s).recommended).toHaveLength(2);
    expect(
      strategicDecision(
        items.map((a, i) =>
          i === 1 ? { ...a, study: { ...a.study, positive: null } } : a,
        ),
        s,
      ).recommended,
    ).toEqual([]);
    expect(JSON.stringify(c)).toBe(snapshot);
    const a = reportAlternative(c, "Cajamarca", "M-03", scenario());
    expect(a.risks.some((r) => r.includes("sin módulo"))).toBe(true);
    expect(a.risks.some((r) => r.includes("identidad"))).toBe(true);
  });
});
