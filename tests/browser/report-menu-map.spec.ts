import { test, expect } from "@playwright/test";
import { selectMapSites } from "./siteSelection";
test.setTimeout(90000);
test("ordena los dos menús y permite elegir sedes con el mapa", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/informe/comparacion-resultados/");
  const navigation = page.locator(".report-navigation");
  await expect(navigation.locator(".report-nav-number")).toHaveText([
    "1",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
  ]);
  await expect(
    navigation
      .getByRole("group", { name: "Analizando Datos", exact: true })
      .getByRole("link"),
  ).toHaveCount(3);
  await expect(
    navigation
      .getByRole("group", { name: "Prediciendo datos", exact: true })
      .getByRole("link"),
  ).toHaveCount(3);
  await expect(navigation.locator(".report-nav-label")).toHaveText([
    "Objetivo del informe",
    "Evaluación de inteligencia comercial",
    "Evaluación de branding e identidad visual",
    "Comparación de indicadores por sede",
    "Evaluación de rentabilidad y viabilidad económica",
    "Consolidado general y comparativo de sedes",
    "Resultado por paquete",
  ]);
  await expect(
    page.getByRole("heading", {
      name: "Comparación de indicadores por sede.",
      exact: true,
    }),
  ).toBeVisible();
  const map = page.locator(".peru-selector");
  await map
    .getByRole("button", { name: "Limpiar selección", exact: true })
    .click();
  await map.getByRole("button", { name: /^Arequipa:/ }).click();
  await map.getByRole("button", { name: /^Cajamarca:/ }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".survey-average-leader > strong")).toHaveText(
    "S/ 15",
  );
  await map.getByRole("button", { name: /^Lima:/ }).click();
  await expect(map.getByRole("checkbox")).toHaveCount(2);
  await map.getByRole("checkbox", { name: "Lima Comas", exact: true }).check();
  await expect(
    map.getByRole("checkbox", { name: "Lima Bellavista", exact: true }),
  ).not.toBeChecked();
  await page.goto("/informe/comercial/");
  await expect(
    page.getByRole("combobox", { name: "Seleccionar ciudad", exact: true }),
  ).toHaveCount(0);
  await map.getByRole("button", { name: /^Cajamarca:/ }).click();
  await expect(
    page.getByRole("heading", { name: "Cajamarca", level: 2, exact: true }),
  ).toBeVisible();
  await expect(
    map.getByRole("radio", { name: "Cajamarca", exact: true }),
  ).toBeChecked();
  await page.goto("/informe/conclusiones/");
  await selectMapSites(page, ["Lima Bellavista"], false);
  await page.getByLabel("Paquete de servicio").selectOption("Alba");
  await expect(page.locator(".metric")).toHaveCount(4);
  await expect(
    map.getByRole("radio", { name: "Lima Bellavista", exact: true }),
  ).toBeChecked();
  for (const path of [
    "/informe/viabilidad/",
    "/informe/consolidado/",
    "/informe/conclusiones/",
  ]) {
    await page.goto(path);
    await expect(page.locator(".peru-selector")).toBeVisible();
    await expect(
      page.getByText("Consultar evaluación documental y financiera anterior", {
        exact: true,
      }),
    ).toHaveCount(0);
  }
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/report-map-${info.project.name}.png`,
    fullPage: false,
  });
  expect(errors).toEqual([]);
});
