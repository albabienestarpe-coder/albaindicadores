import { describe, it, expect, vi, afterEach } from "vitest";
import { loadCatalog } from "../src/services/csv";
import { fixtureCsv } from "./helpers/catalog";
import { limaDate, parsePeruExchange } from "../src/services/exchangeRate";
import {
  simpleExpenseDraft,
  applyInitialAmount,
} from "../src/features/prediction/simpleExpenses";
import { prepareExpenseModel } from "../src/features/prediction/expenseModel";
import { blankDraft } from "../src/features/prediction/resolver";
afterEach(() => vi.unstubAllGlobals());
const response = (periods: unknown[]) =>
  JSON.stringify({
    config: {
      series: [
        {
          name: "Tipo de cambio - TC Sistema bancario SBS (S/ por US$) - Venta",
        },
      ],
    },
    periods,
  });
describe("tipo de cambio oficial y edición de totales", () => {
  it("toma la última cotización numérica y no confunde n.d. con cero ni con un dato de hoy", () => {
    const rate = parsePeruExchange(
      response([
        { name: "07.Dic.26", values: ["3.472"] },
        { name: "10.Dic.26", values: ["n.d."] },
      ]) + "<br><div>Error ajeno al JSON</div>",
      "2026-12-10",
      "2026-12-10T20:00:00Z",
    );
    expect(rate.value).toBe(3.472);
    expect(rate.date).toBe("2026-12-07");
    expect(rate.requestedDate).toBe("2026-12-10");
    expect(limaDate(new Date("2026-12-11T02:00:00Z"))).toBe("2026-12-10");
  });
  it("rechaza fuentes incorrectas, ceros, fechas inválidas y valores futuros", () => {
    expect(() =>
      parsePeruExchange(
        '{"config":{"series":[{"name":"Compra"}]}}',
        "2026-12-10",
        "now",
      ),
    ).toThrow();
    expect(() =>
      parsePeruExchange(
        response([
          { name: "31.Feb.26", values: ["3.4"] },
          { name: "11.Dic.26", values: ["3.4"] },
          { name: "07.Dic.26", values: ["0"] },
        ]),
        "2026-12-10",
        "now",
      ),
    ).toThrow();
  });
  it("calcula con cinco datos sin copiar parciales ni pedir el desglose y convierte USD una sola vez", async () => {
    vi.stubGlobal("fetch", async (u: string) => new Response(fixtureCsv(u)));
    const c = await loadCatalog();
    let d = simpleExpenseDraft(c, "ARE", "M-952", blankDraft(), "2026-12");
    expect(d.expenses!.values.gasto_inicial).toBeNull();
    expect(d.expenses!.values.gasto_mensual).toBeNull();
    expect(d.values.crecimiento_mensual).toBe(0);
    expect(d.values.mes_inicio).toBe("2026-12");
    d = {
      ...d,
      values: {
        ...d.values,
        trafico_frente_diario: 500,
        conversion_pago: 10,
        dias_mes: 30,
      },
      expenses: {
        ...d.expenses!,
        values: { ...d.expenses!.values, gasto_mensual: 10000 },
      },
    };
    d = applyInitialAmount(d, 100000, "PEN");
    const m = prepareExpenseModel(c, "ARE", "M-952", d);
    expect(m.result.investment).toBe(100000);
    expect(m.result.months[0].net).toBe(8000);
    expect(m.netComplete).toBe(false);
    expect(m.cashComplete).toBe(false);
    const rate = parsePeruExchange(
      response([{ name: "07.Dic.26", values: ["3.472"] }]),
      "2026-12-10",
      "now",
    );
    const usd = applyInitialAmount(d, 1000, "USD", rate);
    expect(prepareExpenseModel(c, "ARE", "M-952", usd).result.investment).toBe(
      3472,
    );
    expect(simpleExpenseDraft(c, "ARE", "M-952", usd, "2026-12")).toBe(usd);
    const affirmed = {
      ...d,
      expenses: {
        ...d.expenses!,
        totalCoverageConfirmed: true,
        monthlyReviewed: true,
        taxCoverage: "included" as const,
      },
    };
    const complete = prepareExpenseModel(c, "ARE", "M-952", affirmed);
    expect(complete.netComplete).toBe(true);
    expect(complete.cashComplete).toBe(false);
    expect(complete.result.months[0].net).toBe(8000);
  });
});
