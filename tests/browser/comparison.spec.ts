import { test, expect } from "@playwright/test";
test("cada indicador muestra solo su pregunta relacionada y una explicación", async ({
  page,
}) => {
  await page.goto("/analisis/comparacion/");
  const selector = page.getByRole("combobox", {
    name: "Indicador",
    exact: true,
  });
  const pairs = [
    ["aceptacion", "Intención de consumo"],
    ["interes", "Interés en el servicio"],
    ["precio", "Preferencias de precio"],
    ["duracion", "Preferencias de duración"],
    ["aceptacion_concepto", "Aceptación del concepto"],
  ];
  for (const [id, title] of pairs) {
    await selector.selectOption(id);
    await expect(
      page.getByRole("heading", {
        name: "Respuestas que explican el indicador",
      }),
    ).toHaveCount(0);
    await expect(
      page
        .locator(".chart-explanation")
        .filter({ hasText: "Cada barra representa una sede" })
        .first(),
    ).toContainText("Cada barra representa una sede");
    await expect(page.locator(".chart-explanation").first()).not.toContainText(
      "Muestra el valor publicado de este indicador",
    );
    await expect(
      page.locator(".chart-grid .chart-explanation").first(),
    ).not.toContainText("Muestra el valor publicado de este indicador");
    await expect(
      page.locator(".chart-grid .chart-heading h2").first(),
    ).toContainText(title);
    await expect(
      page.locator(".chart-card .indicator-explanation").first(),
    ).not.toBeEmpty();
  }
  for (const id of ["registros", "validas", "registros_concepto"]) {
    await selector.selectOption(id);
    await expect(page.locator(".chart-grid")).toHaveCount(0);
    await expect(
      page.getByText("Este indicador resume registros", { exact: false }),
    ).toBeVisible();
  }
  await expect(
    page.getByRole("combobox", { name: "Comparar preguntas" }),
  ).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/prediccion/comparativo/");
  await expect(page.locator(".prediction-view .metric")).toHaveCount(0);
  await expect(page.locator("table")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
