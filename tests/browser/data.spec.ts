import { test, expect } from "@playwright/test";
import Papa from "papaparse";
import { studySites } from "./study";
test("las ciudades se descubren de CSV y un error permite reintentar", async ({
  page,
}) => {
  await page.route("**/data/manifest.csv", (route) =>
    route.fulfill({ status: 503, body: "No disponible" }),
  );
  await page.goto("/analisis/");
  await expect(
    page.getByRole("heading", { name: "No pudimos cargar el estudio" }),
  ).toBeVisible();
  await page.unroute("**/data/manifest.csv");
  await page.route("**/data/**/*.csv?*", async (route) => {
    const response = await route.fetch();
    const text = await response.text();
    const rows = Papa.parse<Record<string, string>>(text, {
      header: true,
      skipEmptyLines: true,
    }).data;
    const extra = Papa.unparse(
      rows
        .filter((r) => r.ciudad === studySites[0])
        .map((r) => ({ ...r, ciudad: "Ciudad nueva" })),
      { header: false },
    );
    await route.fulfill({ response, body: text + "\n" + extra + "\n" });
  });
  await page
    .getByRole("button", { name: "Volver a intentar", exact: true })
    .click();
  await expect(
    page.getByRole("option", { name: "Ciudad nueva", exact: true }),
  ).toHaveCount(1);
  await page
    .getByRole("combobox", { name: "Seleccionar ciudad", exact: true })
    .selectOption("Ciudad nueva");
  await expect(
    page.getByText("Ciudad nueva, Perú", { exact: false }),
  ).toBeVisible();
});
test("todas las vistas exportadas cargan sin errores", async ({
  page,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop",
    "El recorrido completo de rutas se verifica una vez en escritorio.",
  );
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const path of [
    "/analisis/comportamiento/",
    "/analisis/precios/",
    "/analisis/intencion/",
    "/analisis/diseno/",
    "/analisis/voz/",
    "/analisis/comparacion/",
    "/prediccion/demanda/",
    "/prediccion/financiero/",
    "/prediccion/ganancias/",
    "/prediccion/optimizacion/",
    "/prediccion/ranking/",
  ]) {
    const response = await page.goto(path);
    expect(response?.ok()).toBe(true);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(
      page.getByText("Datos disponibles", { exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }
  expect(errors).toEqual([]);
});
