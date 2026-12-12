import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";

describe("fuentes actuales del informe", () => {
  it("el informe conserva sus resultados y no contiene las API del simulador anterior", () => {
    expect(
      existsSync("public/data/prediction/condiciones_comerciales.csv"),
    ).toBe(false);
    expect(
      existsSync("public/data/prediction/resultados_rentabilidad.csv"),
    ).toBe(true);
    expect(existsSync("public/data/analysis/centros_comerciales.csv")).toBe(
      false,
    );
    expect(existsSync("src/app/api/data/[...path]/route.ts")).toBe(false);
    expect(existsSync("src/app/api/exchange-rate/route.ts")).toBe(false);
  });
});
