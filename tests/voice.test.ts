import { describe, it, expect } from "vitest";
import type { Row } from "../src/types/data";
import { voiceResponses } from "../src/features/analysis/voiceData";
describe("detalle cualitativo", () => {
  const rows: Row[] = [
    {
      ciudad: "Sede A",
      grupo: "expectativas",
      categoria: "Nueva categoría",
      respuesta: "Comida",
      conteo: 4,
      base_categoria: 10,
      base: 241,
      porcentaje_categoria: 999,
    },
    {
      ciudad: "Sede A",
      grupo: "expectativas",
      categoria: "Nueva categoría",
      respuesta: "Alimentación",
      conteo: 2,
      base_categoria: 10,
      base: 241,
    },
    {
      ciudad: "Sede B",
      grupo: "expectativas",
      categoria: "Nueva categoría",
      respuesta: "Otra sede",
      conteo: 7,
      base_categoria: 10,
      base: 100,
    },
    {
      ciudad: "Sede A",
      grupo: "fidelizacion",
      categoria: "Nueva categoría",
      respuesta: "Otro grupo",
      conteo: 9,
      base_categoria: 10,
      base: 100,
    },
  ];
  it("filtra sede, pregunta y categoría, ordena y recalcula con base_categoria", () => {
    const data = voiceResponses(
      rows,
      "Sede A",
      "expectativas",
      "Nueva categoría",
    );
    expect(data.map((d) => d.text)).toEqual(["Comida", "Alimentación"]);
    expect(data.map((d) => d.percentage)).toEqual([40, 20]);
  });
  it("busca sin acentos sin modificar los porcentajes ni su denominador", () => {
    const data = voiceResponses(
      rows,
      "Sede A",
      "expectativas",
      "Nueva categoría",
      "alimentacion",
    );
    expect(data).toHaveLength(1);
    expect(data[0]).toMatchObject({ base: 10, count: 2, percentage: 20 });
  });
});
