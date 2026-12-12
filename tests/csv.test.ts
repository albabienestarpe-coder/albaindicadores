import { fixtureCsv } from "./helpers/catalog";
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  parseCsv,
  cities,
  groupSum,
  loadCatalog,
  numberCell,
  serializeRows,
} from "../src/services/csv";
describe("lector de CSV", () => {
  it("exporta todas las columnas de datasets distintos y escapa fórmulas", () => {
    const text = serializeRows([
      { ciudad: "Nueva", valor: 1 },
      { ciudad: "Nueva", categoria: "=1+1", conteo: 4 },
    ]);
    expect(text).toContain("ciudad,valor,categoria,conteo");
    expect(text).toContain("'=1+1");
    expect(text).toContain("4");
  });
  afterEach(() => vi.unstubAllGlobals());
  it("interpreta BOM, encabezados, tipos, comillas y nulos", () => {
    const rows = parseCsv(
      '\uFEFFciudad,valor,detalle,activo\n"Lima, Perú",12,,true\n',
      ["ciudad", "valor"],
    );
    expect(rows).toEqual([
      { ciudad: "Lima, Perú", valor: 12, detalle: null, activo: true },
    ]);
  });
  it("rechaza CSV vacío, sin registros o con columnas faltantes", () => {
    expect(() => parseCsv("")).toThrow("vacío");
    expect(() => parseCsv("ciudad,valor\n", ["ciudad"])).toThrow("registros");
    expect(() => parseCsv("a,b\n1,2", ["ciudad"])).toThrow("ciudad");
    expect(() => parseCsv("a,b\n1,2,3")).toThrow("CSV inválido");
  });
  it("agrupa sin asumir nombres de ciudades", () => {
    const rows = parseCsv(
      "ciudad,valor\nNueva ciudad,2\nNueva ciudad,3\nOtra ciudad,4",
    );
    expect(groupSum(rows, "ciudad", "valor").get("Nueva ciudad")).toBe(5);
    expect(
      cities({
        ejemplo: {
          id: "ejemplo",
          version: "1",
          mode: "demo",
          source: "test",
          rows,
        },
      }),
    ).toEqual(["Nueva ciudad", "Otra ciudad"]);
  });
  it("rechaza nulos y números inválidos", () => {
    expect(() => numberCell(null)).toThrow();
    expect(() => numberCell("NaN")).toThrow();
    expect(numberCell("2.5")).toBe(2.5);
  });
  it("carga los archivos publicados y conserva todas las sedes", async () => {
    vi.stubGlobal("fetch", async (url: string) => {
      const path = url.split("?")[0];
      return new Response(fixtureCsv(path));
    });
    const catalog = await loadCatalog();
    expect(Object.keys(catalog)).toHaveLength(26);
    expect(catalog.resultados_rentabilidad.rows).toHaveLength(189);
    expect(catalog.resultados_paquetes.rows).toHaveLength(54);
    const expected = [
      ...new Set(
        parseCsv(
          readFileSync(
            "public/data/analysis/indicadores_regionales.csv",
            "utf8",
          ),
        ).map((r) => String(r.ciudad)),
      ),
    ].sort();
    expect(cities(catalog)).toEqual(
      [...expected, "Bellavista", "Comas", "Trujillo"].sort(),
    );
    expect(cities(catalog)).toContain("Lima Bellavista");
    expect(cities(catalog)).toContain("Lima Comas");
    expect(catalog.indicadores_regionales.mode).toBe("real");
    expect(catalog.parametros_regionales.mode).toBe("demo");
  });
  it("carga análisis sin leer ni depender de los CSV de predicción", async () => {
    const requested: string[] = [];
    vi.stubGlobal("fetch", async (url: string) => {
      requested.push(url);
      if (
        url.includes("/prediction/") &&
        ![
          "/api/data/prediction/condiciones_comerciales.csv",
          "/api/data/prediction/tarifas_propuestas.csv",
        ].includes(url)
      )
        throw new Error("Predicción fuera de alcance");
      return new Response(fixtureCsv(url));
    });
    const catalog = await loadCatalog("analysis");
    expect(Object.keys(catalog)).toHaveLength(18);
    expect(Object.values(catalog).every((d) => d.mode === "real")).toBe(true);
    expect(
      requested.filter((url) => url.includes("/prediction/")),
    ).toHaveLength(2);
  });
  it("comunica errores HTTP", async () => {
    vi.stubGlobal("fetch", async () => new Response("", { status: 404 }));
    await expect(loadCatalog()).rejects.toThrow("404");
  });
});
