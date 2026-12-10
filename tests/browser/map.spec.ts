import { test, expect } from "@playwright/test";
test("mapa selecciona ciudades y separa las dos sedes de Lima", async ({
  page,
}, info) => {
  await page.goto("/analisis/comparacion/");
  const map = page.getByRole("region", {
    name: "Seleccionar sedes en el mapa del Perú",
  });
  await expect(map).toBeVisible();
  await expect(
    page.getByRole("combobox", { name: "Seleccionar ciudad", exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("combobox", { name: "Seleccionar sede", exact: true }),
  ).toHaveCount(0);
  await expect(map.locator('[data-department="LIMA"]')).toHaveAttribute(
    "data-selected",
    "true",
  );
  const arequipa = map.getByRole("button", { name: /^Arequipa:/ });
  await arequipa.focus();
  await page.keyboard.press("Enter");
  await expect(arequipa).toHaveAttribute("aria-pressed", "false");
  await expect(map.locator('[data-department="AREQUIPA"]')).toHaveAttribute(
    "data-selected",
    "false",
  );
  await map.getByRole("button", { name: /^Lima:/ }).click();
  await expect(map.getByRole("checkbox")).toHaveCount(2);
  await map
    .getByRole("checkbox", { name: "Lima Bellavista", exact: true })
    .uncheck();
  await expect(map.locator('[data-department="LIMA"]')).toHaveAttribute(
    "data-selected",
    "false",
  );
  await expect(
    map.getByRole("checkbox", { name: "Lima Comas", exact: true }),
  ).toBeChecked();
  await expect(page.locator(".chart-grid .chart-card")).toHaveCount(4);
  await map
    .getByRole("checkbox", { name: "Lima Comas", exact: true })
    .uncheck();
  await expect(page.locator(".chart-grid .chart-card")).toHaveCount(3);
  await map
    .getByRole("button", { name: "Limpiar selección", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Selecciona una sede" }),
  ).toBeVisible();
  await map
    .getByRole("button", { name: "Seleccionar todas", exact: true })
    .click();
  await expect(page.locator(".chart-grid .chart-card")).toHaveCount(6);
  await expect(map.locator('[data-department="LIMA"]')).toHaveAttribute(
    "data-selected",
    "true",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/${info.project.name}-peru-map.png`,
    fullPage: true,
  });
});
