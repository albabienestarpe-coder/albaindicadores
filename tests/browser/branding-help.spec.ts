import { test, expect } from "@playwright/test";
import { studyRows, formatPercent } from "./study";
import { selectMapSites } from "./siteSelection";

test("branding conserva bases, empates y opciones desconocidas al comparar sedes", async ({
  page,
}) => {
  await page.goto("/informe/comparacion-resultados/");
  await page.getByLabel("Aspecto a comparar").selectOption("identidad");
  await selectMapSites(page, ["Arequipa", "Cajamarca"]);
  await expect(page.locator(".survey-winner")).toHaveCount(2);
  for (const site of ["Arequipa", "Cajamarca"]) {
    const rows = studyRows("preferencias_diseno", site, "identidad");
    const maximum = Math.max(...rows.map((r) => Number(r.conteo)));
    const winners = rows.filter((r) => Number(r.conteo) === maximum);
    const card = page.locator(`.survey-winner[data-site="${site}"]`);
    await expect(card.locator("strong")).toHaveText(
      winners.map((r) => r.categoria).join(" / "),
    );
    for (const row of winners) {
      await expect(card).toContainText(`${row.conteo} respuestas`);
      await expect(card).toContainText(
        formatPercent((Number(row.conteo) / Number(row.base)) * 100),
      );
      await expect(card).toContainText(`base ${row.base}`);
    }
  }
  await expect(
    page.locator('.survey-winner[data-site="Arequipa"]'),
  ).toContainText("Empate");
  await expect(
    page.locator(
      '.survey-site-images[data-site="Arequipa"] figure[data-option="Opción 3"]',
    ),
  ).toContainText("No se interpreta como cero votos");
  await expect(page.locator(".survey-comparison-chart")).toContainText(
    "no garantizan ventas",
  );
  await expect(page.locator("table")).toHaveCount(0);
});
