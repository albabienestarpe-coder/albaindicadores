import { test, expect, type Page } from "@playwright/test";
import { studyRate, formatPercent } from "./study";
import { selectMapSites } from "./siteSelection";
test.setTimeout(90000);
async function nav(page: Page, name: string) {
  if (
    await page
      .getByRole("button", { name: "Abrir menú", exact: true })
      .isVisible()
  )
    await page.getByRole("button", { name: "Abrir menú", exact: true }).click();
  await page.locator(".report-navigation a").filter({ hasText: name }).click();
}
async function clean(page: Page) {
  await expect(page.locator("table")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
}
test("informe ejecutivo usa seis sedes reales, menú y gráficos adaptables", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Objetivo del informe." }),
  ).toBeVisible();
  await expect(page.locator(".report-navigation a")).toHaveCount(7);
  await expect(
    page.locator(
      '.report-navigation a[href^="/analisis"],.report-navigation a[href^="/prediccion"]',
    ),
  ).toHaveCount(0);
  await expect(page.locator(".report-scope span")).toHaveCount(6);
  await expect(page.locator(".report-site")).toHaveCount(0);
  await expect(page.locator(".metrics")).toHaveCount(0);
  await nav(page, "Consolidado general y comparativo de sedes");
  await expect(page.locator(".result-comparison-grid .chart-card")).toHaveCount(
    6,
  );
  await expect(page.locator(".peru-site-list input")).toHaveCount(6);
  await expect(page.locator('.report-site[data-site="TRU"]')).toHaveCount(0);
  await expect(page.locator("canvas").first()).toBeVisible();
  await clean(page);
  await page.screenshot({
    path: `test-results/${info.project.name}-strategic.png`,
    fullPage: true,
  });
  await nav(page, "Evaluación de inteligencia comercial");
  await expect(
    page
      .locator(".metric")
      .filter({ hasText: "Intención de consumo" })
      .locator("strong"),
  ).toHaveText(formatPercent(studyRate("Arequipa")));
  await selectMapSites(page, ["Cajamarca"], false);
  await expect(
    page
      .locator(".metric")
      .filter({ hasText: "Intención de consumo" })
      .locator("strong"),
  ).toHaveText(formatPercent(studyRate("Cajamarca")));
  await page
    .getByRole("combobox", { name: "Aspecto comercial", exact: true })
    .selectOption("voz_consumidor|expectativas");
  await expect(
    page.getByRole("heading", {
      name: "Expectativas del servicio",
      exact: true,
    }),
  ).toBeVisible();
  await clean(page);
  expect(errors).toEqual([]);
});
test("branding conserva escala, preferencias y datos no medidos", async ({
  page,
}) => {
  await page.goto("/informe/branding/");
  await expect(
    page.getByText("No hay una pregunta directa identificada", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("combobox", {
      name: "Aspecto de identidad y diseño",
      exact: true,
    })
    .selectOption("logo");
  await expect(
    page.getByRole("heading", {
      name: "Preferencia de logotipo",
      exact: true,
    }),
  ).toBeVisible();
  await selectMapSites(page, ["Lima Comas"], false);
  await expect(
    page.getByRole("heading", { name: "Lima Comas", exact: true }),
  ).toBeVisible();
  await clean(page);
});
