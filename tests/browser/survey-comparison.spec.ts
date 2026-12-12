import { test, expect } from "@playwright/test";
import { selectMapSites } from "./siteSelection";
test.setTimeout(90000);
test("evaluaciones originales y comparación en un menú independiente", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/informe/comercial/");
  await expect(page.locator(".metric")).toHaveCount(4);
  await expect(page.getByLabel("Aspecto comercial")).toBeVisible();
  await expect(page.getByLabel("Sedes a comparar")).toHaveCount(0);
  await page.goto("/informe/branding/");
  await expect(page.locator(".branding-question")).toHaveCount(8);
  await expect(page.getByLabel("Aspecto de identidad y diseño")).toBeVisible();
  await expect(page.locator(".metric-explanation")).toHaveCount(3);
  for (const section of ["comparacion-resultados"]) {
    await page.goto(`/informe/${section}/`);
    await expect(
      page.getByLabel("Aspecto a comparar").locator("option"),
    ).toHaveCount(10);
    await expect(page.locator(".peru-site-list input")).toHaveCount(6);
    await selectMapSites(page, ["Arequipa", "Cajamarca"]);
    await expect(page.locator(".survey-winner")).toHaveCount(2);
    await page.getByLabel("Aspecto a comparar").selectOption("precio");
    await expect(page.locator(".survey-average-leader > strong")).toHaveText(
      "S/ 15",
    );
    await expect(
      page.locator('[data-average-option="s/ 15"] > strong'),
    ).toHaveText(
      new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(
        ((93 / 266) * 100 + (138 / 275) * 100) / 2,
      ) + " %",
    );
    await expect(
      page.locator('.survey-winner[data-site="Arequipa"] > strong'),
    ).toHaveText("S/ 20");
    await expect(
      page.locator('.survey-winner[data-site="Cajamarca"] > strong'),
    ).toHaveText("S/ 15");
    await expect(page.locator(".survey-comparison-chart canvas")).toHaveCount(
      1,
    );
    await page.getByLabel("Aspecto a comparar").selectOption("duracion");
    await expect(
      page.getByRole("heading", {
        name: "Duración preferida · ranking del promedio",
        exact: true,
      }),
    ).toBeVisible();
    await page.getByLabel("Aspecto a comparar").selectOption("identidad");
    await expect(
      page.locator('.survey-winner[data-site="Arequipa"]'),
    ).toContainText("Empate");
    await expect(
      page.locator('.survey-winner[data-site="Arequipa"] > strong'),
    ).toHaveText("Opción 1 / Opción 2");
    await expect(page.locator(".survey-site-images")).toHaveCount(2);
    await expect(page.locator(".survey-site-images img").first()).toBeVisible();
    for (const id of [
      "logo",
      "sillon",
      "isla",
      "cantidad",
      "distribucion",
      "elementos",
      "ubicacion",
    ]) {
      await page.getByLabel("Aspecto a comparar").selectOption(id);
      await expect(page.locator(".survey-site-images")).toHaveCount(2);
    }
    await page.getByLabel("Aspecto a comparar").selectOption("logo");
    await page
      .locator(".survey-site-images img")
      .first()
      .scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        page
          .locator(".survey-site-images img")
          .first()
          .evaluate((img) => (img as HTMLImageElement).naturalWidth),
      )
      .toBeGreaterThan(0);
    await page.locator(".survey-site-images button").first().click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page
      .getByRole("button", { name: "Cerrar imagen", exact: true })
      .click();
    await expect(page.getByRole("dialog")).not.toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    ).toBe(true);
    await page.locator(".survey-comparison-chart").screenshot({
      path: `test-results/survey-${section}-${info.project.name}.png`,
    });
    await selectMapSites(page, []);
    await expect(
      page.getByText(
        "Selecciona al menos una sede para comparar sus preferencias.",
        { exact: true },
      ),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
});
