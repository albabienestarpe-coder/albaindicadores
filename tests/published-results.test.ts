import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Catalog } from "../src/types/data";
import { loadCatalog, parseCsv } from "../src/services/csv";
import {
  resolveExpenses,
  blankExpenses,
} from "../src/features/prediction/expenses";
import {
  selectionId,
  resultRecord,
  resultSites,
  packageRecords,
  comparisonRecords,
  validateResults,
  periods,
} from "../src/features/prediction/results";
const catalog: Catalog = Object.fromEntries(
  ["resultados_rentabilidad", "resultados_paquetes"].map((id) => [
    id,
    {
      id,
      version: "test",
      mode: "real",
      source: `${id}.csv`,
      rows: parseCsv(readFileSync(`public/data/prediction/${id}.csv`, "utf8")),
    },
  ]),
);
afterEach(() => vi.unstubAllGlobals());
describe("resultados publicados sin cálculos financieros", () => {
  it("conserva la evaluación documental sin imputar cifras cuando falta la fuente histórica", () => {
    const pending = resolveExpenses(
      catalog,
      "ARE",
      "M-952",
      blankExpenses(),
      null,
    );
    expect(pending.initial.total).toBeNull();
    expect(pending.monthly.total).toBeNull();
    expect(pending.netComplete).toBe(false);
    expect(pending.missing).toContain(
      "No hay gastos documentados para esta ubicación.",
    );
  });
  it("valida las seis sedes y las 63 combinaciones en tres periodos", () => {
    expect(() => validateResults(catalog)).not.toThrow();
    expect(resultSites(catalog).map((s) => s.name)).toEqual([
      "Arequipa",
      "Cajamarca",
      "Chiclayo",
      "Huancayo",
      "Lima Comas",
      "Lima Bellavista",
    ]);
    expect(catalog.resultados_rentabilidad.rows).toHaveLength(189);
    for (let mask = 1; mask < 64; mask++) {
      const ids = resultSites(catalog)
        .filter((_, i) => (mask & (1 << i)) !== 0)
        .map((s) => s.id);
      for (const [period] of periods) {
        const original = catalog.resultados_rentabilidad.rows.find(
          (r) =>
            String(r.seleccion_id) === ids.join("-") && r.periodo === period,
        );
        expect(resultRecord(catalog, [...ids].reverse(), period)).toBe(
          original,
        );
      }
    }
  });
  it("busca directamente la combinación 3-5 y no agrega ni convierte importes", () => {
    expect(selectionId(["5", "3", "5"])).toBe("3-5");
    const published = {
      ...catalog,
      resultados_rentabilidad: {
        ...catalog.resultados_rentabilidad,
        rows: catalog.resultados_rentabilidad.rows.map((r) =>
          String(r.seleccion_id) === "3-5" && r.periodo === "mes"
            ? { ...r, ingresos_pen: 123.45, ganancia_operativa_pen: -42.13 }
            : r,
        ),
      },
    };
    expect(resultRecord(published, ["5", "3"], "mes")?.ingresos_pen).toBe(
      123.45,
    );
    expect(
      resultRecord(published, ["3", "5"], "mes")?.ganancia_operativa_pen,
    ).toBe(-42.13);
    for (const [period] of periods) {
      const r = resultRecord(catalog, ["1"], period)!;
      expect(r.capital_inicial_pen).toBe(110800);
      expect(r.reserva_liquidez_pen).toBe(40800);
      expect(r.recuperacion_meses).toBe(16.16);
      expect(r.recuperacion_dias).toBe(485);
    }
  });
  it("filtra paquetes por sede y periodo sin cambiar sus cifras", () => {
    expect(catalog.resultados_paquetes.rows).toHaveLength(54);
    for (const s of resultSites(catalog))
      for (const [period] of periods) {
        const rows = packageRecords(catalog, s.id, period);
        expect(rows).toHaveLength(3);
        expect(
          rows.every((r) => catalog.resultados_paquetes.rows.includes(r)),
        ).toBe(true);
        expect(rows.map((r) => r.paquete)).toEqual([
          "Calma",
          "Conexión",
          "Alba",
        ]);
      }
    expect(packageRecords(catalog, "1", "dia")[0].ingresos_pen).toBe(125.07);
  });
  it("compara exclusivamente registros individuales ordenados por el indicador", () => {
    const rows = comparisonRecords(
      catalog,
      ["1", "3", "5"],
      "mes",
      "ingresos_pen",
    );
    expect(rows).toHaveLength(3);
    expect(rows.every((r) => r.cantidad_sedes === 1)).toBe(true);
    expect(rows.map((r) => r.ingresos_pen)).toEqual(
      rows.map((r) => r.ingresos_pen).sort((a, b) => Number(b) - Number(a)),
    );
    const times = comparisonRecords(
      catalog,
      ["1", "2", "3", "4", "5", "6"],
      "anio",
      "recuperacion_meses",
    ).map((r) => r.recuperacion_meses);
    expect(times).toEqual([...times].sort((a, b) => Number(a) - Number(b)));
  });
  it("rechaza duplicados, combinaciones faltantes y paquetes con sede incorrecta", () => {
    const copy = () => structuredClone(catalog);
    let c = copy();
    c.resultados_rentabilidad.rows.pop();
    expect(() => validateResults(c)).toThrow("faltan combinaciones");
    c = copy();
    c.resultados_rentabilidad.rows.push(c.resultados_rentabilidad.rows[0]);
    expect(() => validateResults(c)).toThrow("duplicada");
    c = copy();
    c.resultados_paquetes.rows[0].sede = "Otra sede";
    expect(() => validateResults(c)).toThrow("inválido");
    expect(resultRecord(catalog, [], "mes")).toBeUndefined();
  });
  it("carga Predicción exclusivamente desde los dos archivos de resultados", async () => {
    const paths: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      paths.push(url);
      return new Response(readFileSync(`public${url}`, "utf8"));
    });
    const before = JSON.stringify(catalog);
    const loaded = await loadCatalog("prediction");
    expect(Object.keys(loaded).sort()).toEqual([
      "resultados_paquetes",
      "resultados_rentabilidad",
    ]);
    expect(paths.sort()).toEqual([
      "/data/prediction/resultados_paquetes.csv",
      "/data/prediction/resultados_rentabilidad.csv",
    ]);
    comparisonRecords(catalog, ["6", "2"], "mes", "gastos_pen");
    expect(JSON.stringify(catalog)).toBe(before);
  });
});
