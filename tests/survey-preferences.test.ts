import { readFileSync } from "node:fs";
import { describe, it, expect } from "vitest";
import type { Catalog } from "../src/types/data";
import { parseCsv } from "../src/services/csv";
import {
  surveyComparison,
  surveyTopics,
  averagePreferenceRanking,
} from "../src/features/strategy/surveyPreferences";
import { reportSites } from "../src/features/strategy/data";
const catalog: Catalog = Object.fromEntries(
  ["preferencias_precios", "preferencias_duracion", "preferencias_diseno"].map(
    (id) => [
      id,
      {
        id,
        mode: "real",
        version: "test",
        source: `${id}.csv`,
        rows: parseCsv(readFileSync(`public/data/analysis/${id}.csv`, "utf8")),
      },
    ],
  ),
);
describe("preferencias comparadas por sede", () => {
  it("promedia porcentajes con el mismo peso por sede, en lugar de agrupar encuestados", () => {
    const sample: Catalog = {
      preferencias_precios: {
        id: "preferencias_precios",
        mode: "real",
        version: "test",
        source: "test",
        rows: [
          {
            ciudad: "A",
            grupo: "precio",
            categoria: "Opción A",
            conteo: 9,
            base: 10,
          },
          {
            ciudad: "A",
            grupo: "precio",
            categoria: "Opción B",
            conteo: 1,
            base: 10,
          },
          {
            ciudad: "B",
            grupo: "precio",
            categoria: "Opción A",
            conteo: 10,
            base: 100,
          },
          {
            ciudad: "B",
            grupo: "precio",
            categoria: "Opción B",
            conteo: 90,
            base: 100,
          },
        ],
      },
    };
    const ranking = averagePreferenceRanking(
      surveyComparison(sample, ["A", "B", "A"], "precio"),
    );
    expect(ranking.map((r) => r.average)).toEqual([50, 50]);
    expect(ranking.map((r) => r.position)).toEqual([1, 1]);
    expect(ranking[0].sites).toBe(2);
    expect(ranking.find((r) => r.name === "Opción A")!.average).not.toBeCloseTo(
      (19 / 110) * 100,
    );
  });
  it("ordena el promedio real y mantiene los datos ausentes pendientes", () => {
    const ranking = averagePreferenceRanking(
      surveyComparison(catalog, ["Arequipa", "Cajamarca"], "precio"),
    );
    expect(ranking[0].name).toBe("S/ 15");
    expect(ranking[0].average).toBeCloseTo(
      ((93 / 266) * 100 + (138 / 275) * 100) / 2,
    );
    const missing = ranking.find((r) => r.name === "Más de S/ 40")!;
    expect(missing.average).toBeNull();
    expect(missing.position).toBeNull();
    expect(missing.missingSites).toEqual(["Cajamarca"]);
    expect(averagePreferenceRanking([])).toEqual([]);
    for (const topic of surveyTopics) {
      const all = averagePreferenceRanking(
        surveyComparison(catalog, reportSites, topic.id),
      );
      const values = all.flatMap((r) =>
        r.average === null ? [] : [r.average],
      );
      expect(values).toEqual([...values].sort((a, b) => b - a));
      expect(all.every((r) => r.average === null || r.sites === 6)).toBe(true);
    }
  });
  it("ofrece los diez aspectos y conserva las preguntas de las seis sedes", () => {
    expect(surveyTopics).toHaveLength(10);
    for (const topic of surveyTopics) {
      const results = surveyComparison(catalog, reportSites, topic.id);
      expect(results).toHaveLength(6);
      for (const result of results) {
        expect(result.q.data.length).toBeGreaterThan(0);
        expect(
          result.q.rows.every(
            (r) => r.ciudad === result.site && r.grupo === topic.group,
          ),
        ).toBe(true);
        for (const d of result.q.data)
          expect(d.value).toBeCloseTo((d.count / d.base) * 100);
      }
    }
  });
  it("mantiene las bases independientes y muestra la preferencia propia de cada sede", () => {
    const results = surveyComparison(
      catalog,
      ["Arequipa", "Cajamarca"],
      "precio",
    );
    expect(results[0].leaders[0].name).toBe("S/ 20");
    expect(results[0].leaders[0].count).toBe(101);
    expect(results[0].leaders[0].base).toBe(266);
    expect(results[1].leaders[0].name).toBe("S/ 15");
    expect(results[1].leaders[0].base).toBe(275);
  });
  it("presenta ambas opciones empatadas y conserva las respuestas ambiguas", () => {
    const [{ q, leaders }] = surveyComparison(
      catalog,
      ["Arequipa"],
      "identidad",
    );
    expect(leaders.map((d) => d.name)).toEqual(["Opción 1", "Opción 2"]);
    expect(q.data.find((d) => d.ambiguous)?.count).toBe(45);
    expect(leaders.every((d) => d.count === 81 && d.base === 261)).toBe(true);
  });
  it("maneja selección vacía y ausencia de datos sin fabricar una opción ganadora", () => {
    expect(surveyComparison(catalog, [], "logo")).toEqual([]);
    expect(surveyComparison({}, ["Arequipa"], "logo")[0].leaders).toEqual([]);
    const before = JSON.stringify(catalog);
    surveyComparison(catalog, reportSites, "logo");
    expect(JSON.stringify(catalog)).toBe(before);
  });
});
