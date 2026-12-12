import { describe, it, expect, vi, afterEach } from "vitest";
import Papa from "papaparse";
import { loadCatalog } from "../src/services/csv";
import {
  resolveParameters,
  parameterProgress,
} from "../src/features/prediction/resolver";
import { fixtureCsv } from "./helpers/catalog";
afterEach(() => vi.unstubAllGlobals());
async function catalog() {
  vi.stubGlobal("fetch", async (url: string) => new Response(fixtureCsv(url)));
  return loadCatalog();
}
describe("autocompletar por sede y pendientes reales", () => {
  it("prefiere la capacidad observada del módulo al plan genérico sin tocar los archivos", async () => {
    const c = await catalog(),
      original = JSON.stringify(c);
    expect(
      resolveParameters(c, "CHI", "M-01").find((p) => p.key === "sillones"),
    ).toMatchObject({
      value: 4,
      source: "observacion_sedes.csv",
      column: "sillones_estimados",
      modified: false,
    });
    expect(
      resolveParameters(c, "ARE", "M-952").find((p) => p.key === "sillones")
        ?.value,
    ).toBe(7);
    expect(
      resolveParameters(c, "CHI", "M-01", { sillones: 6 }).find(
        (p) => p.key === "sillones",
      )?.value,
    ).toBe(6);
    expect(JSON.stringify(c)).toBe(original);
  });
  it("busca todos los campos también en inversión y respeta valores cero documentados", async () => {
    const c = await catalog();
    c.parametros_inversion.rows.push(
      {
        parametro: "horas_dia",
        valor: 9,
        unidad: "horas",
        estado: "planificado",
        fuente: "Plan local",
        mall_id: "CHI",
        modulo_id: "M-01",
      },
      {
        parametro: "marketing",
        valor: 0,
        unidad: "PEN",
        estado: "documentado",
        fuente: "Plan local",
        mall_id: "CHI",
      },
      {
        parametro: "disponibilidad",
        valor: 90,
        unidad: "%",
        estado: "estimado",
        fuente: "Plan general",
      },
    );
    const p = resolveParameters(c, "CHI", "M-01"),
      by = (key: string) => p.find((p) => p.key === key)!;
    expect(by("horas_dia")).toMatchObject({
      value: 9,
      source: "parametros_inversion.csv",
      column: "valor (horas_dia)",
    });
    expect(by("marketing").value).toBe(0);
    expect(by("disponibilidad").value).toBe(90);
    expect(
      parameterProgress(p).pending.some((p) =>
        ["horas_dia", "marketing", "disponibilidad"].includes(p.key),
      ),
    ).toBe(false);
    expect(
      resolveParameters(c, "ARE", "M-952").find((p) => p.key === "horas_dia")
        ?.value,
    ).toBeNull();
  });
  it("no asigna a un módulo las observaciones sin correspondencia confirmada", async () => {
    const c = await catalog();
    c.observacion_sedes.rows.find(
      (r) => r.mall_id === "CAJ",
    )!.sillones_estimados = 2;
    for (const moduleId of ["M-03", "M-08A"])
      expect(
        resolveParameters(c, "CAJ", moduleId).find((p) => p.key === "sillones")
          ?.value,
      ).toBe(7);
  });
  it("precarga regionales reales y coincidentes, nunca las cifras de demostración", async () => {
    const c = await catalog();
    const p = resolveParameters(c, "ARE", "M-952");
    expect(p.find((p) => p.key === "trafico_frente_diario")?.value).toBeNull();
    expect(p.find((p) => p.key === "conversion_pago")?.value).toBeNull();
    c.parametros_regionales.mode = "real";
    c.parametros_regionales.rows = [
      {
        ciudad: "Arequipa",
        centro_comercial: "Mallplaza Arequipa",
        visitantes_diarios: 4000,
        transeuntes_diarios: 700,
        conversion: 0,
      },
    ];
    const real = resolveParameters(c, "ARE", "M-952");
    expect(real.find((p) => p.key === "trafico_frente_diario")).toMatchObject({
      value: 700,
      source: "parametros_regionales.csv",
      column: "transeuntes_diarios",
    });
    expect(real.find((p) => p.key === "conversion_pago")?.value).toBe(0);
    expect(
      resolveParameters(c, "CHI", "M-01").find(
        (p) => p.key === "trafico_frente_diario",
      )?.value,
    ).toBeNull();
  });
  it("prioriza módulo y sede sobre global sin mezclar módulos del mismo mall", async () => {
    const c = await catalog();
    c.entradas_simulador.rows.push(
      {
        campo: "horas_dia",
        valor: 8,
        unidad: "horas",
        estado: "documentado",
        mall_id: "CAJ",
      },
      {
        campo: "horas_dia",
        valor: 10,
        unidad: "horas",
        estado: "documentado",
        mall_id: "CAJ",
        modulo_id: "M-08A",
      },
    );
    expect(
      resolveParameters(c, "CAJ", "M-03").find((p) => p.key === "horas_dia")
        ?.value,
    ).toBe(8);
    expect(
      resolveParameters(c, "CAJ", "M-08A").find((p) => p.key === "horas_dia")
        ?.value,
    ).toBe(10);
    expect(
      resolveParameters(c, "ARE", "M-952").find((p) => p.key === "horas_dia")
        ?.value,
    ).toBeNull();
  });
  it("detecta conflictos equivalentes, conserva el campo pendiente y permite resolverlo", async () => {
    const c = await catalog();
    c.entradas_simulador.rows.push(
      {
        campo: "horas_dia",
        valor: 8,
        unidad: "horas",
        estado: "documentado",
        mall_id: "CHI",
      },
      {
        campo: "horas_dia",
        valor: 10,
        unidad: "horas",
        estado: "documentado",
        mall_id: "CHI",
      },
    );
    const p = resolveParameters(c, "CHI", "M-01");
    expect(p.find((p) => p.key === "horas_dia")).toMatchObject({
      value: null,
      status: "Por confirmar",
    });
    expect(
      parameterProgress(p).pending.some((p) => p.key === "horas_dia"),
    ).toBe(true);
    expect(
      resolveParameters(c, "CHI", "M-01", { horas_dia: 9 }).find(
        (p) => p.key === "horas_dia",
      )?.value,
    ).toBe(9);
  });
  it("el contador solo incluye obligatorios vacíos o inválidos y respeta el borrado manual", async () => {
    const c = await catalog(),
      base = resolveParameters(c, "CHI", "M-01"),
      start = parameterProgress(base);
    const changed = resolveParameters(c, "CHI", "M-01", {
      horas_dia: 10,
      marketing: 0,
    });
    expect(parameterProgress(changed).pending.length).toBe(
      start.pending.length - 2,
    );
    expect(
      parameterProgress(changed).pending.some(
        (p) => p.key === "tasa_descuento",
      ),
    ).toBe(false);
    const cleared = resolveParameters(c, "CHI", "M-01", { sillones: null });
    expect(cleared.find((p) => p.key === "sillones")?.value).toBeNull();
    expect(parameterProgress(cleared).pending.length).toBe(
      start.pending.length + 1,
    );
  });
  it("completa mezcla desde encuestas solo con correspondencia exacta", async () => {
    const c = await catalog();
    const before = resolveParameters(c, "ARE", "M-952");
    expect(
      before
        .filter((p) => p.key.startsWith("participacion_"))
        .every((p) => p.value === null),
    ).toBe(true);
    c.tarifas_propuestas.rows.forEach((r, i) => {
      r.precio_pen = [15, 20, 30][i];
      r.duracion_min = [15, 20, 30][i];
    });
    const p = resolveParameters(c, "ARE", "M-952"),
      mix = p.filter((p) => p.key.startsWith("participacion_"));
    expect(
      mix.every(
        (p) =>
          p.source === "preferencias_paquetes.csv" && p.status === "Estimado",
      ),
    ).toBe(true);
    expect(mix.reduce((sum, p) => sum + Number(p.value), 0)).toBeCloseTo(100);
  });
  it("el lector admite valores por sede y mantiene la clave única dentro de cada ámbito", async () => {
    vi.stubGlobal("fetch", async (url: string) => {
      let text = fixtureCsv(url);
      if (url.endsWith("entradas_simulador.csv")) {
        const parsed = Papa.parse<Record<string, unknown>>(text, {
          header: true,
          dynamicTyping: true,
          skipEmptyLines: true,
        }).data;
        parsed.push(
          {
            campo: "horas_dia",
            unidad: "horas",
            valor: 8,
            estado: "documentado",
            mall_id: "CHI",
          },
          {
            campo: "horas_dia",
            unidad: "horas",
            valor: 10,
            estado: "documentado",
            mall_id: "ARE",
          },
        );
        text = Papa.unparse(parsed, {
          columns: ["campo", "unidad", "valor", "estado", "mall_id"],
        });
      }
      return new Response(text);
    });
    const c = await loadCatalog();
    expect(
      resolveParameters(c, "CHI", "M-01").find((p) => p.key === "horas_dia")
        ?.value,
    ).toBe(8);
  });
});
