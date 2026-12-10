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
      name: "Ver tabla: Intención de consumo",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("cell", { name: "Definitivamente sí", exact: true }),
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
    page.getByRole("heading", { name: "Resumen predictivo." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Parámetros", exact: true }).click();
  await expect(
    page.getByText("Construye tu escenario", { exact: true }),
  ).toBeVisible();
  const price = page.getByRole("spinbutton", {
    name: "Precio por sesión",
    exact: false,
  });
  await price.fill("20");
  if (testInfo.project.name !== "desktop")
    await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  await page
    .getByRole("link", { name: "Simulador comercial", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Simulador comercial.", exact: true }),
  ).toBeVisible();
  const parameters = page.getByRole("button", {
    name: "Parámetros",
    exact: true,
  });
  if ((await parameters.getAttribute("aria-expanded")) !== "true")
    await parameters.click();
  await expect(
    page.getByRole("spinbutton", { name: "Precio por sesión", exact: false }),
  ).toHaveValue("20");
  await expect(page.getByText("S/ 15", { exact: true })).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-prediction.png`,
    fullPage: true,
  });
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
  await page.goto("/prediccion/riesgo/");
  await expect(
    page.getByRole("heading", {
      name: "Las probabilidades necesitan supuestos explícitos",
    }),
  ).toBeVisible();
  await expect(page.getByText("Obtener utilidad", { exact: true })).toHaveCount(
    0,
  );
  await page.getByRole("checkbox").check();
  await page
    .getByRole("button", { name: "Simular riesgo", exact: true })
    .click();
  await expect(
    page.getByText("Obtener utilidad", { exact: true }),
  ).toBeVisible();
});
