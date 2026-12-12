import { describe, it, expect } from "vitest";
import type { Catalog, Row } from "../src/types/data";
import {
  baseLabel,
  groupTitles,
  humanize,
  isPositive,
  locationGroups,
  preferred,
  question,
  questions,
  rate,
  tableRows,
} from "../src/features/analysis/data";
function dataset(id: string, rows: Row[]): Catalog {
  return { [id]: { id, mode: "real", source: "Prueba", version: "1", rows } };
}
describe("adaptador del estudio real", () => {
  it("no mezcla preguntas ni suma las primeras filas para calcular intención", () => {
    const catalog = dataset("intencion_consumo", [
      {
        ciudad: "Sede",
        grupo: "interes",
        categoria: "Definitivamente sí",
        conteo: 90,
        base: 100,
      },
      {
        ciudad: "Sede",
        grupo: "intencion",
        categoria: "Indecisos",
        conteo: 15,
        base: 50,
      },
      {
        ciudad: "Sede",
        grupo: "intencion",
        categoria: "Probablemente no",
        conteo: 5,
        base: 50,
      },
      {
        ciudad: "Sede",
        grupo: "intencion",
        categoria: "Probablemente sí",
        conteo: 10,
        base: 50,
      },
      {
        ciudad: "Sede",
        grupo: "intencion",
        categoria: "Definitivamente sí",
        conteo: 20,
        base: 50,
      },
      {
        ciudad: "Sede",
        grupo: "aceptacion",
        categoria: 5,
        conteo: 20,
        base: 25,
      },
    ]);
    expect(
      rate(
        question(catalog, "Sede", "intencion_consumo", "intencion"),
        isPositive,
      ),
    ).toBe(60);
    expect(
      rate(
        question(catalog, "Sede", "intencion_consumo", "interes"),
        isPositive,
      ),
    ).toBe(90);
    expect(questions(catalog, "Sede", "intencion_consumo")).toHaveLength(3);
    expect(
      question(catalog, "Sede", "intencion_consumo", "aceptacion").data[0].name,
    ).toBe("5");
  });
  it("usa la base de cada pregunta y conserva la precisión hasta presentar", () => {
    const catalog = dataset("comportamiento_consumidor", [
      {
        ciudad: "Sede",
        grupo: "estres",
        categoria: "Una opción nueva",
        conteo: 3,
        base: 7,
      },
      {
        ciudad: "Sede",
        grupo: "momento",
        categoria: "Otra opción",
        conteo: 3,
        base: 20,
      },
    ]);
    const q = question(catalog, "Sede", "comportamiento_consumidor", "estres");
    expect(q.data[0].value).toBeCloseTo((3 / 7) * 100, 12);
    expect(baseLabel(q)).toContain("7 respuestas");
    expect(tableRows(q.data)[0]).toMatchObject({
      Base: 7,
      "Porcentaje (%)": 42.86,
    });
    expect(
      question(catalog, "Sede", "comportamiento_consumidor", "momento").data[0]
        .value,
    ).toBe(15);
  });
  it("descubre grupos y categorías desconocidos y no limita las opciones al demo", () => {
    const rows = Array.from({ length: 18 }, (_, i) => ({
      ciudad: "Sede",
      grupo: "pregunta_nueva",
      categoria: `Alternativa ${i}`,
      conteo: 1,
      base: 18,
    }));
    const q = questions(
      dataset("preferencias_diseno", rows),
      "Sede",
      "preferencias_diseno",
    );
    expect(q[0].data).toHaveLength(18);
    expect(groupTitles[q[0].group] ?? humanize(q[0].group)).toBe(
      "Pregunta nueva",
    );
  });
  it("preserva paquetes abiertos, precios ausentes y duraciones no numéricas", () => {
    const catalog = dataset("preferencias_paquetes", [
      {
        ciudad: "Sede",
        grupo: "paquete",
        categoria: "Más de 40 minutos por un precio superior a S/ 40.",
        conteo: 9,
        base: 10,
        precio: null,
        duracion: null,
      },
      {
        ciudad: "Sede",
        grupo: "paquete",
        categoria: "Ninguna de las alternativas",
        conteo: 1,
        base: 10,
        precio: "abierto",
        duracion: "variable",
      },
    ]);
    const q = question(catalog, "Sede", "preferencias_paquetes", "paquete");
    expect(q.data).toHaveLength(2);
    expect(q.data[0].value).toBe(90);
    expect(preferred(q)).toContain("Más de 40");
    expect(q.rows[0].precio).toBeNull();
    expect(q.rows[0].duracion).toBeNull();
    expect(q.rows[1].precio).toBe("abierto");
  });
  it("identifica opciones ambiguas sin redistribuir su conteo", () => {
    const q = question(
      dataset("preferencias_diseno", [
        {
          ciudad: "Sede",
          grupo: "identidad",
          categoria: "Opción 1",
          conteo: 3,
          base: 5,
        },
        {
          ciudad: "Sede",
          grupo: "identidad",
          categoria: "Opción sin número (ambigua)",
          conteo: 2,
          base: 5,
        },
      ]),
      "Sede",
      "preferencias_diseno",
      "identidad",
    );
    expect(q.data.map((d) => d.ambiguous)).toEqual([false, true]);
    expect(q.data[1].count).toBe(2);
    expect(tableRows(q.data)[1].Observación).toContain("ambigua");
  });
  it("no normaliza las menciones múltiples a 100 %", () => {
    const q = question(
      dataset("voz_consumidor", [
        {
          ciudad: "Sede",
          grupo: "expectativas",
          categoria: "Tema A",
          conteo: 8,
          base: 10,
          seleccion_multiple: "True",
        },
        {
          ciudad: "Sede",
          grupo: "expectativas",
          categoria: "Sin clasificar",
          conteo: 6,
          base: 10,
          seleccion_multiple: true,
        },
      ]),
      "Sede",
      "voz_consumidor",
      "expectativas",
    );
    expect(q.multiple).toBe(true);
    expect(q.data.reduce((n, d) => n + d.value, 0)).toBe(140);
    expect(q.data[1].name).toBe("Sin clasificar");
  });
  it("no fabrica agregados sin respuestas o con bases inconsistentes", () => {
    expect(
      rate(question({}, "Sede", "intencion_consumo", "intencion"), isPositive),
    ).toBeNull();
    const q = question(
      dataset("intencion_consumo", [
        {
          ciudad: "Sede",
          grupo: "intencion",
          categoria: "Probablemente sí",
          conteo: 1,
          base: 4,
        },
        {
          ciudad: "Sede",
          grupo: "intencion",
          categoria: "Definitivamente sí",
          conteo: 1,
          base: 5,
        },
      ]),
      "Sede",
      "intencion_consumo",
      "intencion",
    );
    expect(rate(q, isPositive)).toBeNull();
  });
  it("mantiene las dos sedes de Lima independientes", () => {
    const groups = locationGroups([
      "Lima Bellavista",
      "Lima Comas",
      "Ciudad con espacios",
    ]);
    expect(groups.find((g) => g.city === "Lima")?.sites).toEqual([
      "Lima Bellavista",
      "Lima Comas",
    ]);
    expect(groups.find((g) => g.city === "Ciudad con espacios")?.sites).toEqual(
      ["Ciudad con espacios"],
    );
  });
});
