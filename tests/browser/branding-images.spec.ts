import { test, expect } from "@playwright/test";
import { studyRows, formatPercent } from "./study";
import { selectMapSites } from "./siteSelection";
test.setTimeout(90000);
test("cada pregunta vincula imagen, opción y votos; conserva empates y datos desconocidos", async ({
  page,
}, info) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const response = await page.request.get("/api/design-assets");
  expect(response.ok()).toBe(true);
  const manifest = await response.json();
  expect(Object.keys(manifest)).toHaveLength(8);
  expect(manifest.identidad).toHaveLength(4);
  await page.goto("/informe/comparacion-resultados/");
  await page.getByLabel("Aspecto a comparar").selectOption("identidad");
  await expect(page.locator(".survey-winner")).toHaveCount(1);
  const identity = page.locator('[data-question="identidad"]');
  await expect(identity.locator(".design-images img")).toHaveCount(4);
  const first = identity.locator('figure[data-option="Opción 1"]');
  const row = studyRows("preferencias_diseno", "Arequipa", "identidad").find(
    (r) => r.categoria === "Opción 1",
  )!;
  await expect(first).toContainText(`${row.conteo} respuestas`);
  await expect(first).toContainText(
    formatPercent((Number(row.conteo) / Number(row.base)) * 100),
  );
  await expect(first).toContainText("Empate en primer lugar");
  await expect(identity.locator(".design-leading")).toHaveCount(2);
  const missing = identity.locator('figure[data-option="Opción 3"]');
  await expect(missing).toContainText("Sin dato publicado para esta sede");
  await expect(missing).toContainText("No se interpreta como cero votos");
  const ambiguous = identity
    .locator("figure")
    .filter({ hasText: "Respuesta ambigua" });
  await expect(ambiguous.locator("img")).toHaveCount(0);
  const images = identity.locator(".design-images img");
  for (const img of await images.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty("complete", true);
    expect(
      await img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
  }
  await first
    .getByRole("button", {
      name: "Ampliar imagen: Identidad visual: Opción 1",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("dialog", {
      name: "Imagen ampliada: Identidad visual",
      exact: true,
    }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("dialog", {
      name: "Imagen ampliada: Identidad visual",
      exact: true,
    }),
  ).not.toBeVisible();
  await page
    .getByRole("combobox", {
      name: "Aspecto a comparar",
      exact: true,
    })
    .selectOption("logo");
  const logo = page.locator('[data-question="logo"]');
  const winningLogo = logo.locator(".design-leading");
  await expect(winningLogo).toContainText("Opción 4");
  await expect(winningLogo.locator("img")).toHaveJSProperty(
    "src",
    new URL(
      manifest.logo.find((a: { number: number }) => a.number === 4).url,
      page.url(),
    ).href,
  );
  for (const img of await logo.locator(".design-images img").all()) {
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveJSProperty("complete", true);
    expect(
      await img.evaluate((el) => (el as HTMLImageElement).naturalWidth),
    ).toBeGreaterThan(0);
  }
  await logo.locator(".design-gallery").screenshot({
    path: `test-results/${info.project.name}-branding-images.png`,
    animations: "disabled",
  });
  await selectMapSites(page, ["Cajamarca"]);
  await page.getByLabel("Aspecto a comparar").selectOption("identidad");
  const caj = studyRows("preferencias_diseno", "Cajamarca", "identidad").find(
    (r) => r.categoria === "Opción 1",
  )!;
  await expect(
    page.locator('[data-question="identidad"] figure[data-option="Opción 1"]'),
  ).toContainText(`${caj.conteo} respuestas`);
  await expect(page.locator("table")).toHaveCount(0);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
