import { describe, it, expect, vi, afterEach } from "vitest";
import { loadCatalog } from "../src/services/csv";
import { fixtureCsv } from "./helpers/catalog";
import {
  blankExpenses,
  resolveExpenses,
  expenseRow,
  type ExpenseSetup,
} from "../src/features/prediction/expenses";
import { blankDraft, type Draft } from "../src/features/prediction/resolver";
import { prepareExpenseModel } from "../src/features/prediction/expenseModel";
afterEach(() => vi.unstubAllGlobals());
async function catalog() {
  vi.stubGlobal("fetch", async (u: string) => new Response(fixtureCsv(u)));
  return loadCatalog();
}
const automatic = (): ExpenseSetup => ({
  ...blankExpenses(),
  initialReviewed: true,
  monthlyReviewed: true,
  taxCoverage: "included",
  values: {
    tipo_cambio: 3.7,
    modalidad_garantia: "deposito",
    regla_pie: "derecho_ingreso",
    regla_renta: "maximo",
    base_cargos: "renta_minima",
    otros_gastos_iniciales_pen: 1000,
    otros_gastos_mensuales_pen: 2000,
    impuestos_iniciales_pen: 500,
    impuestos_mensuales_pen: 150,
    depreciacion_mensual_pen: 200,
    ipc_pct: 0,
  },
});
const scenario = (expenses: ExpenseSetup): Draft => ({
  ...blankDraft(),
  expenses,
  values: {
    trafico_frente_diario: 500,
    conversion_pago: 10,
    dias_mes: 30,
    crecimiento_mensual: 0,
    mes_inicio: "2026-12",
  },
});
describe("gastos documentados, automáticos y manuales", () => {
  it("lee ocho módulos con valores faltantes intactos y relaciona ambas claves", async () => {
    const c = await catalog();
    expect(c.gastos_prediccion.rows).toHaveLength(8);
    expect(expenseRow(c, "CAJ", "M-03")?.renta_minima_pen).toBe(2500);
    expect(expenseRow(c, "CAJ", "M-08A")?.renta_minima_pen).toBe(3400);
    expect(expenseRow(c, "ARE", "M-952")?.tipo_cambio).toBeNull();
    expect(expenseRow(c, "ARE", "M-952")?.gasto_inicial).toBeNull();
  });
  it("nunca trata los parciales como totales y no inventa las bases porcentuales", async () => {
    const c = await catalog(),
      r = resolveExpenses(c, "ARE", "M-952", blankExpenses(), null);
    expect(r.initial.total).toBeNull();
    expect(r.monthly.total).toBeNull();
    expect(r.initial.partial).toBe(16000);
    expect(r.monthly.parts.some((p) => p.name === "Gastos comunes")).toBe(
      false,
    );
    expect(r.initial.parts.some((p) => p.value === 22500)).toBe(false);
    expect(r.missing.join(" ")).toContain("Tipo de cambio");
  });
  it("reconcilia inversión y gastos mensuales sin duplicar los parciales", async () => {
    const c = await catalog(),
      r = resolveExpenses(c, "ARE", "M-952", automatic(), 18000);
    expect(r.monthly.total).toBe(11975);
    expect(r.monthly.fixed).toBe(11975);
    expect(r.monthly.variable).toBe(0);
    expect(r.initial.total).toBe(
      56000 * 3.7 + 15000 + 1000 + 30000 + 3 * (11975 - 200) + 1000 + 500,
    );
    expect(r.initial.total).toBe(290025);
    expect(
      r.initial.parts.filter((p) => p.name === "Pie de ingreso"),
    ).toHaveLength(1);
    expect(r.netComplete).toBe(true);
  });
  it("la garantía fianza usa únicamente el desembolso efectivo, no su nominal", async () => {
    const c = await catalog(),
      e = automatic();
    e.values = {
      ...e.values,
      modalidad_garantia: "fianza",
      fianza_costo_pen: 1000,
      fianza_efectivo_pen: 2000,
    };
    const r = resolveExpenses(c, "ARE", "M-952", e, 18000);
    expect(r.initial.total).toBe(290025 - 30000 + 3000);
    expect(
      r.initial.parts
        .filter((p) => /fianza/.test(p.name))
        .reduce((s, p) => s + p.value, 0),
    ).toBe(3000);
    expect(r.initial.parts.some((p) => p.value === 22500)).toBe(false);
  });
  it("los totales manuales reemplazan todos los componentes y no exigen tipo de cambio", async () => {
    const c = await catalog(),
      e: ExpenseSetup = {
        ...blankExpenses(),
        initialMode: "manual",
        monthlyMode: "manual",
        values: { gasto_inicial: 100000, gasto_mensual: 10000 },
      };
    const r = resolveExpenses(c, "ARE", "M-952", e, 18000);
    expect(r.initial.total).toBe(100000);
    expect(r.monthly.total).toBe(10000);
    expect(r.initial.parts).toHaveLength(1);
    expect(r.monthly.parts).toHaveLength(1);
    expect(r.netComplete).toBe(false);
    const m = prepareExpenseModel(c, "ARE", "M-952", scenario(e));
    expect(m.result.investment).toBe(100000);
    expect(m.result.months[0].net).toBe(8000);
    expect(m.cashComplete).toBe(false);
  });
  it("la confirmación contable y depreciación no se suman otra vez al total manual", async () => {
    const c = await catalog(),
      e: ExpenseSetup = {
        ...blankExpenses(),
        initialMode: "manual",
        monthlyMode: "manual",
        monthlyReviewed: true,
        taxCoverage: "included",
        values: {
          gasto_inicial: 100000,
          gasto_mensual: 10000,
          depreciacion_mensual_pen: 200,
        },
      };
    const m = prepareExpenseModel(c, "ARE", "M-952", scenario(e));
    expect(m.result.months[0].net).toBe(8000);
    expect(m.result.months[0].cash).toBe(8200);
    expect(m.netComplete).toBe(true);
    expect(m.result.months[0].revenue - m.result.months[0].net).toBe(10000);
  });
  it("respeta máximo/aditiva y bases sobre ventas, distinguiendo fijos y variables", async () => {
    const c = await catalog(),
      e = automatic(),
      base = resolveExpenses(c, "ARE", "M-952", e, 1000000);
    expect(base.monthly.total).toBe(89475);
    expect(base.monthly.variable).toBe(77500);
    const additive = resolveExpenses(
      c,
      "ARE",
      "M-952",
      { ...e, values: { ...e.values, regla_renta: "aditiva" } },
      18000,
    );
    expect(additive.monthly.total).toBe(13505);
    const sales = resolveExpenses(
      c,
      "ARE",
      "M-952",
      { ...e, values: { ...e.values, base_cargos: "ventas" } },
      18000,
    );
    expect(sales.monthly.total).toBe(14075);
  });
  it("aplica rentas adicionales e incremento anual y acredita anticipos en caja", async () => {
    const c = await catalog(),
      e = automatic(),
      r = resolveExpenses(c, "ARE", "M-952", e, 18000, 24);
    expect(r.monthlyAt(18000, 0).cashAdjustment).toBe(625);
    expect(r.monthlyAt(18000, 11).cashAdjustment).toBe(625 - 7500);
    expect(r.monthlyAt(0, 12).total).toBeCloseTo(9625 * 1.05 + 2350);
    const advance = resolveExpenses(
      c,
      "ARE",
      "M-952",
      { ...e, values: { ...e.values, regla_pie: "anticipo" } },
      18000,
    );
    expect(advance.monthlyAt(18000, 0).cashAdjustment).toBe(8125);
    expect(advance.monthlyAt(18000, 2).cashAdjustment).toBe(625);
  });
  it("capital manual reemplaza la reserva y cambiar sillones recalcula USD", async () => {
    const c = await catalog(),
      e = automatic();
    e.values = { ...e.values, capital_trabajo_pen: 5000, sillones: 4 };
    const r = resolveExpenses(c, "ARE", "M-952", e, 18000);
    expect(
      r.initial.parts.find((p) => p.name === "Capital de trabajo")?.value,
    ).toBe(5000);
    expect(
      r.initial.parts.find((p) => p.name === "Sillones convertidos a PEN")
        ?.value,
    ).toBe(4 * 8000 * 3.7);
  });
  it("restaurar recupera los parciales sin modificar el catálogo", async () => {
    const c = await catalog(),
      snapshot = JSON.stringify(c);
    const changed = automatic();
    changed.values.renta_minima_pen = 9000;
    resolveExpenses(c, "ARE", "M-952", changed, 18000);
    expect(
      resolveExpenses(c, "ARE", "M-952", blankExpenses(), null).initial.total,
    ).toBeNull();
    expect(JSON.stringify(c)).toBe(snapshot);
  });
  it("los resultados reaccionan al tráfico y al gasto manual sin pedir capacidad ficticia", async () => {
    const c = await catalog(),
      e: ExpenseSetup = {
        ...blankExpenses(),
        initialMode: "manual",
        monthlyMode: "manual",
        values: { gasto_inicial: 100000, gasto_mensual: 10000 },
      };
    const a = scenario(e),
      m = prepareExpenseModel(c, "ARE", "M-952", a),
      higher = prepareExpenseModel(c, "ARE", "M-952", {
        ...a,
        values: { ...a.values, conversion_pago: 20 },
      });
    expect(higher.result.months[0].net).toBe(26000);
    expect(m.capacityKnown).toBe(false);
    expect(m.requiredFor(0)?.sessions).toBe(834);
  });
});
