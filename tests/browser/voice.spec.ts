import { test, expect } from "@playwright/test";
import { studyRows, formatPercent } from "./study";
test("voz: categorías dinámicas, detalle ordenado y búsqueda por sede", async ({
  page,
}, info) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/analisis/voz/");
  await expect(
    page.getByRole("heading", {
      name: "Expectativas del servicio",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Factores de fidelización",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    requests.some((url) => url.includes("voz_consumidor_detalle.csv")),
  ).toBe(false);
  for (const site of ["Arequipa", "Lima Bellavista", "Lima Comas"]) {
    await page
      .getByRole("combobox", { name: "Seleccionar ciudad", exact: true })
      .selectOption(site.startsWith("Lima ") ? "Lima" : site);
    await page
      .getByRole("combobox", { name: "Seleccionar sede", exact: true })
      .selectOption(site);
    const general = studyRows("voz_consumidor", site, "expectativas");
    const group = page.locator(".voice-group").filter({
      has: page.getByRole("heading", {
        name: "Expectativas del servicio",
        exact: true,
      }),
    });
    await expect(group.locator(".voice-chart-select option")).toHaveCount(
      general.length + 1,
    );
    await expect(group.locator(".voice-selected-detail")).toHaveCount(0);
    const canvas = group.locator("canvas").first();
    await expect(canvas).toBeVisible();
    const box = await canvas.boundingBox();
    if (!box) throw new Error("Gráfico no visible");
    await canvas.click({
      position: {
        x: box.width <= 400 ? 135 : 195,
        y: 12 + (box.height - 47) / general.length / 2,
      },
    });
    await expect(group.locator(".voice-selected-detail")).toBeVisible();
    await page
      .getByRole("button", { name: "Cerrar detalle", exact: true })
      .click();
    const category =
      general.find((r) => r.categoria === "Alimentación") ?? general[0];
    await group
      .getByRole("combobox", { name: "Explorar categoría", exact: true })
      .selectOption(String(category.categoria));
    await expect(
      group.locator(".voice-selected-detail .panel-heading"),
    ).toContainText(
      formatPercent((Number(category.conteo) / Number(category.base)) * 100),
    );
    const expected = studyRows("voz_consumidor_detalle", site, "expectativas")
      .filter((r) => r.categoria === category.categoria)
      .sort(
        (a, b) =>
          Number(b.conteo) - Number(a.conteo) ||
          String(a.respuesta).localeCompare(String(b.respuesta), "es"),
      );
    await expect(group.locator(".voice-response")).toHaveCount(expected.length);
    const first = group.locator(".voice-response").first();
    await expect(first.locator("p")).toHaveText(String(expected[0].respuesta));
    await expect(first).toContainText(
      formatPercent(
        (Number(expected[0].conteo) / Number(expected[0].base_categoria)) * 100,
      ),
    );
    const search = group.getByRole("searchbox");
    await search.fill("zzzzsincoincidencias");
    await expect(group.locator(".voice-response")).toHaveCount(0);
    await search.fill(String(expected[0].respuesta));
    await expect(group.locator(".voice-response").first()).toContainText(
      String(expected[0].respuesta),
    );
    await search.fill("");
    await page
      .getByRole("button", { name: "Cerrar detalle", exact: true })
      .click();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.screenshot({
    path: `test-results/${info.project.name}-voice-detail.png`,
    fullPage: true,
  });
});
