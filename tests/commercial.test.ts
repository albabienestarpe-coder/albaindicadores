import { fixtureCsv } from "./helpers/catalog";
﻿import { describe, it, expect, vi, afterEach } from "vitest";
import { loadCatalog } from "../src/services/csv";
import { loadCommercial } from "../src/features/analysis/commercialLoader";
import {
  divide,
  traffic,
  locations,
  globalIntent,
  surveyMall,
} from "../src/features/analysis/commercialData";
afterEach(() => vi.unstubAllGlobals());
const mock = (alter?: (path: string, text: string) => string) =>
  vi.stubGlobal("fetch", async (url: string) => {
    const path = url.split("?")[0],
      text = fixtureCsv(path);
    return new Response(alter ? alter(path, text) : text);
  });
describe("análisis comercial con CSV reales", () => {
  it("preserva desconocidos y protege divisiones", () => {
    expect(divide(null, 10)).toBeNull();
    expect(divide(10, 0)).toBeNull();
    expect(divide(5, 10)).toBe(0.5);
    expect(
      traffic({ visitas_reportadas: 8600000, periodo: "no indicado" }).monthly,
    ).toBeNull();
    expect(
      traffic({ visitas_reportadas: 500000, periodo: "mensual" }).monthly,
    ).toBe(500000);
    expect(
      traffic({ visitas_reportadas: 1200, periodo: "anual" }).monthly,
    ).toBe(100);
  });
  it("relaciona módulos por ambas claves sin duplicar y detecta discrepancias", async () => {
    mock();
    const c = await loadCatalog("analysis"),
      l = locations(c);
    expect(l).toHaveLength(8);
    expect(locations(c, "CAJ")).toHaveLength(2);
    const b = locations(c, "BEL")[0];
    expect(b.cost).toBeCloseTo(7500 / 17.5);
    expect(b.provisional).toBe(true);
    expect(locations(c, "COM")[0].provisional).toBe(true);
    expect(surveyMall["Lima Bellavista"]).toBe("BEL");
    expect(surveyMall["Lima Comas"]).toBe("COM");
    expect(c.intencion_consumo.rows.some((r) => r.ciudad === "Trujillo")).toBe(
      false,
    );
  });
  it("pondera intención global por bases independientes", async () => {
    mock();
    const c = await loadCatalog("analysis"),
      g = globalIntent(c),
      r = c.intencion_consumo.rows.filter((r) => r.grupo === "intencion");
    const base = [...new Set(r.map((r) => r.ciudad))].reduce<number>(
      (n, s) => n + Number(r.find((r) => r.ciudad === s)?.base),
      0,
    );
    expect(g.base).toBe(base);
    expect(g.value).toBeCloseTo((g.count / base) * 100);
  });
  it("rechaza claves duplicadas", async () => {
    mock((p, t) =>
      p.endsWith("ubicaciones_comerciales.csv")
        ? t + "\n" + t.split(/\r?\n/)[1]
        : t,
    );
    await expect(loadCommercial()).rejects.toThrow("duplicada");
  });
  it("rechaza números inválidos y relaciones huérfanas", async () => {
    mock((p, t) =>
      p.endsWith("centros_comerciales.csv")
        ? t.replace("8600000", "desconocido")
        : t,
    );
    await expect(loadCommercial()).rejects.toThrow("valor inválido");
    mock((p, t) =>
      p.endsWith("competencia.csv")
        ? t.replace("COM,Massage", "XXX,Massage")
        : t,
    );
    await expect(loadCommercial()).rejects.toThrow("centro desconocido");
  });
});
