import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import Papa from "papaparse";
import { selectMapSites } from "./siteSelection";
const records = Papa.parse<Record<string, string>>(
  readFileSync("public/data/prediction/resultados_rentabilidad.csv", "utf8"),
  { header: true, skipEmptyLines: true },
).data;
const money = (v: string) =>
  new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(v));
const number = (v: string) =>
  new Intl.NumberFormat("es-PE", { maximumFractionDigits: 4 }).format(
    Number(v),
  );
test("consulta combinaciones y periodos exactos sin cálculos ni controles financieros", async ({
  page,
}, info) => {
  const csvRequests: string[] = [],
    errors: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(".csv")) csvRequests.push(new URL(r.url()).pathname);
  });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/informe/viabilidad/");
  await expect(
    page.getByRole("heading", {
      name: "Evaluación de rentabilidad y viabilidad económica.",
      exact: true,
    }),
  ).toBeVisible();
  const view = page.locator(".published-results");
  await expect(view.locator(".metric")).toHaveCount(7);
  await expect(page.locator(".report-navigation a")).toHaveCount(7);
  await expect(view.locator(".chart-actions")).toHaveCount(0);
  await expect(view.locator('input[type="number"], table')).toHaveCount(0);
  await expect(view.locator(".peru-site-list input")).toHaveCount(6);
  for (const ids of [["1", "2", "3", "4", "5", "6"], ["3", "5"], ["1"]]) {
    await selectMapSites(
      page,
      ids.map((id) => records.find((r) => r.seleccion_id === id)!.sedes),
    );
    for (const period of ["dia", "mes", "anio"]) {
      await page.getByLabel("Periodo de resultados").selectOption(period);
      const r = records.find(
        (r) => r.seleccion_id === ids.join("-") && r.periodo === period,
      )!;
      for (const [label, value] of [
        ["Clientes estimados", number(r.sesiones)],
        ["Ingresos", money(r.ingresos_pen)],
        ["Gastos", money(r.gastos_pen)],
        ["Ganancia operativa", money(r.ganancia_operativa_pen)],
        ["Capital inicial requerido", money(r.capital_inicial_pen)],
        ["Reserva de liquidez", money(r.reserva_liquidez_pen)],
        [
          "Tiempo de recuperación del capital",
          `${number(r.recuperacion_meses)} meses · ${number(r.recuperacion_dias)} días`,
        ],
      ])
        await expect(
          view
            .locator(".metric")
            .filter({
              has: page
                .locator(".metric-top > span")
                .getByText(label, { exact: true }),
            })
            .locator("strong"),
        ).toHaveText(value);
      await expect(view.locator(".package-results")).toHaveCount(
        ids.length === 1 ? 1 : 0,
      );
    }
  }
  expect(
    csvRequests.some((p) => p.includes("/api/data/") || p.includes("demo")),
  ).toBe(false);
  expect(
    [...new Set(csvRequests)].filter((p) => p.endsWith(".csv")),
  ).toHaveLength(10);
  await expect(view.locator("canvas")).toHaveCount(5);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 1,
    ),
  ).toBe(true);
  await page.screenshot({
    path: `test-results/published-results-${info.project.name}.png`,
    fullPage: false,
  });
  await selectMapSites(page, []);
  await expect(
    view.getByText("Selecciona al menos una sede para consultar resultados."),
  ).toBeVisible();
  await expect(view.locator(".metric")).toHaveCount(0);
  await page.goto("/informe/consolidado/");
  await expect(page.getByLabel("Indicador comparativo")).toHaveCount(0);
  await selectMapSites(page, ["Chiclayo", "Lima Comas"]);
  await expect(
    page.getByRole("heading", {
      name: "Comparativo: Tiempo de recuperación",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator(".published-results canvas")).toHaveCount(6);
  expect(errors).toEqual([]);
});
test("Análisis conserva sus gráficos e Informe conecta los resultados publicados", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/informe/comercial/");
  await expect(
    page.getByRole("heading", {
      name: "Evaluación de inteligencia comercial.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("canvas").first()).toBeVisible();
  expect(
    await page.getByRole("button", { name: /^Ampliar:/ }).count(),
  ).toBeGreaterThan(0);
  await page.goto("/informe/viabilidad/");
  await expect(page.locator(".published-results .metric")).toHaveCount(7);
  await expect(
    page.getByText("No pudimos cargar el estudio", { exact: true }),
  ).toHaveCount(0);
  await expect(page.locator(".report-navigation a")).toHaveCount(7);
  expect(errors).toEqual([]);
});
