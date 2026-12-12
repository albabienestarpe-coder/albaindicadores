import { test, expect, type Page } from "@playwright/test";
import { studyRows, studySites, studyRate, formatPercent } from "./study";
async function selectSite(page: Page, site: string) {
  await page
    .getByRole("combobox", { name: "Seleccionar ciudad", exact: true })
    .selectOption(site.startsWith("Lima ") ? "Lima" : site);
  await page
    .getByRole("combobox", { name: "Seleccionar sede", exact: true })
    .selectOption(site);
}
test("ciudades y sedes independientes con indicadores calculados del estudio", async ({
  page,
}) => {
  const requested: string[] = [];
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("request", (r) => {
    if (r.url().includes("/data/")) requested.push(r.url());
  });
  await page.goto("/analisis/");
  await expect(page.locator(".metric").first()).toBeVisible();
  for (const site of ["Lima Bellavista", "Lima Comas"]) {
    await selectSite(page, site);
    await expect(
      page.getByRole("combobox", { name: "Seleccionar sede", exact: true }),
    ).toHaveValue(site);
    await expect(
      page
        .locator(".metric")
        .filter({ hasText: "Intención de consumo" })
        .locator("strong"),
    ).toHaveText(formatPercent(studyRate(site)));
    const records = studyRows("indicadores_regionales", site).find(
      (r) => r.indicador === "registros",
    )!.valor;
    await expect(page.locator(".overview-kicker")).toContainText(
      `${records} registros`,
    );
  }
  await page
    .getByText("Indicadores publicados y bases del estudio", { exact: false })
    .click();
  await expect(
    page.getByText("Registros del concepto", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Aceptación del concepto", { exact: true }),
  ).toBeVisible();
  expect(
    requested.filter(
      (url) =>
        url.includes("/prediction/") &&
        !url.endsWith("/condiciones_comerciales.csv") &&
        !url.endsWith("/tarifas_propuestas.csv"),
    ),
  ).toEqual([]);
  expect(errors).toEqual([]);
  await expect(
    page.getByText("Modo demostración", { exact: true }),
  ).toHaveCount(0);
});
test("precios abiertos y todas las categorías permanecen con su base", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/analisis/precios/");
  await expect(
    page.getByRole("button", {
      name: "Ver detalle: Combinaciones de precio y duración",
      exact: true,
    }),
  ).toBeVisible();
  const sites =
    testInfo.project.name === "desktop" ? studySites : [studySites[0]];
  for (const site of sites) {
    await selectSite(page, site);
    const button = page.getByRole("button", {
      name: "Ver detalle: Combinaciones de precio y duración",
      exact: true,
    });
    if (await button.count()) await button.click();
    const card = page.locator(".chart-card").filter({
      has: page.getByRole("heading", {
        name: "Combinaciones de precio y duración",
        exact: true,
      }),
    });
    const expected = studyRows("preferencias_paquetes", site, "paquete");
    await expect(card.locator(".record-card")).toHaveCount(expected.length);
    const actual = await card
      .locator(".record-card")
      .evaluateAll((rows) =>
        rows.map((row) =>
          [...row.querySelectorAll("dd")].map((cell) => cell.textContent),
        ),
      );
    expect(actual.map((row) => row.slice(0, 4))).toEqual(
      expected.map((r) => [
        String(r.categoria),
        String(r.conteo),
        String(r.base),
        String(Math.round((Number(r.conteo) / Number(r.base)) * 10000) / 100),
      ]),
    );
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  expect(errors).toEqual([]);
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-real-prices.png`,
    fullPage: true,
  });
});
test("bases por pregunta, diseño ambiguo y voz exploratoria", async ({
  page,
}, testInfo) => {
  await page.goto("/analisis/comportamiento/");
  const stress = page.locator(".chart-card").filter({
    has: page.getByRole("heading", {
      name: "Cansancio o estrés",
      exact: true,
    }),
  });
  const base = studyRows(
    "comportamiento_consumidor",
    studySites[0],
    "estres",
  )[0].base;
  await expect(stress).toContainText(`Base de la pregunta: ${base} respuestas`);
  await page.goto("/analisis/intencion/");
  await expect(
    page.getByRole("heading", { name: "Interés en el servicio", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Aceptación del concepto", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Diferenciación de la propuesta",
      exact: true,
    }),
  ).toBeVisible();
  await page.goto("/analisis/diseno/");
  const identity = page.locator(".chart-card").filter({
    has: page.getByRole("heading", { name: "Identidad visual", exact: true }),
  });
  await expect(
    identity.getByText("Opciones ambiguas", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Ver detalle: Identidad visual", exact: true })
    .click();
  await expect(
    identity.getByText("Opción sin número (ambigua)", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-real-design.png`,
    fullPage: true,
  });
  await page.goto("/analisis/voz/");
  await expect(
    page.getByRole("heading", {
      name: "Categorización exploratoria.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".voice-group")).toHaveCount(
    new Set(studyRows("voz_consumidor", studySites[0]).map((r) => r.grupo))
      .size,
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/${testInfo.project.name}-real-voice.png`,
    fullPage: true,
  });
});
