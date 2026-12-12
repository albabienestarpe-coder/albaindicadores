import { describe, it, expect, vi, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { proxy } from "../src/proxy";
import { existsSync } from "node:fs";
afterEach(() => vi.unstubAllEnvs());
describe("acceso a información comercial", () => {
  it("producción falla cerrada sin credenciales y exige autenticación", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ALBA_LOCAL_ONLY", "");
    vi.stubEnv("ALBA_AUTH_USER", "");
    vi.stubEnv("ALBA_AUTH_PASSWORD", "");
    const request = new NextRequest(
      "https://alba.example/data/prediction/resultados_rentabilidad.csv",
    );
    expect(proxy(request).status).toBe(503);
    vi.stubEnv("ALBA_AUTH_USER", "alba");
    vi.stubEnv("ALBA_AUTH_PASSWORD", "clave-de-prueba");
    expect(proxy(request).status).toBe(401);
    const authorized = new NextRequest(request.url, {
      headers: {
        authorization: `Basic ${Buffer.from("alba:clave-de-prueba").toString("base64")}`,
      },
    });
    expect(proxy(authorized).status).toBe(200);
  });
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
