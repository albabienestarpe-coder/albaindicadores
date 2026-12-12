import { test, expect } from "@playwright/test";
test("nuevas vistas comerciales, ayuda y comparación responden sin desbordar", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const section of [
    "centros",
    "ubicaciones",
    "competencia",
    "hipotesis",
  ]) {
    await page.goto(`/analisis/${section}/`);
    await expect(
      page.getByText("Datos disponibles", { exact: true }),
    ).toBeVisible();
    await expect(page.locator(".chart-card").first()).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page
    .getByRole("button", {
      name: "Información: Validación de hipótesis comerciales",
      exact: true,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("¿Cómo se calcula?", { exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.goto("/analisis/ubicaciones/");
  await page
    .getByRole("combobox", { name: "Seleccionar ciudad", exact: true })
    .selectOption("Cajamarca");

  await page
    .getByText("Contexto y observaciones", { exact: true })
    .first()
    .click();
  await expect(page.getByText("M-08A", { exact: true })).toBeVisible();
  await page.goto("/analisis/comparacion/");
  await page
    .getByText("Contexto y observaciones", { exact: true })
    .first()
    .click();
  await expect(
    page.getByText("Solo cotizada; sin encuestas", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("table")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
