import { test, expect } from "@playwright/test";
import { studySites, studyRate, formatPercent } from "./study";
test("carga CSV, cambia vistas y adapta navegación sin desbordar", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/analisis/");
  await expect(
    page.getByRole("heading", { name: "Resumen general." }),
  ).toBeVisible();
  await expect(
    page
      .locator(".metric")
      .filter({ hasText: "Intención de consumo" })
      .locator("strong"),
  ).toHaveText(formatPercent(studyRate(studySites[0])));
  await expect(page.locator("canvas").first()).toBeVisible();
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-analysis.png`,
    fullPage: true,
  });
  await expect(
    page.locator(".real-banner").getByText("Datos publicados", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", {
      name: "Ver detalle: Intención de consumo",
      exact: true,
    })
    .click();
  await expect(
    page.getByText("Definitivamente sí", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Ampliar: Intención de consumo",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  if (testInfo.project.name !== "desktop")
    await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  await page
    .getByRole("link", { name: "Predicción de datos", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Rentabilidad proyectada." }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", {
      name: "Seleccionar sedes en el mapa del Perú",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".prediction-view .metric")).toHaveCount(7);
  await expect(page.locator("table")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("estados de riesgo y segmentación no inventan conclusiones", async ({
  page,
}) => {
  await page.goto("/analisis/segmentacion/");
  await expect(
    page.getByRole("heading", {
      name: "El modelo de segmentación aún no está disponible",
    }),
  ).toBeVisible();
  await page.goto("/prediccion/comparativo/");
  await expect(page.locator(".prediction-view .metric")).toHaveCount(0);
  await expect(
    page.getByRole("heading", {
      name: "Comparativo de sedes.",
      exact: true,
    }),
  ).toBeVisible();
});
