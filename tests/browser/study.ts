import { readFileSync } from "node:fs";
import Papa from "papaparse";
type StudyRow = Record<string, string | number | boolean | null>;
export function studyRows(
  dataset: string,
  site?: string,
  group?: string,
): StudyRow[] {
  return Papa.parse<StudyRow>(
    readFileSync(`public/data/analysis/${dataset}.csv`, "utf8"),
    { header: true, skipEmptyLines: true, dynamicTyping: true },
  ).data.filter(
    (r) => (!site || r.ciudad === site) && (!group || r.grupo === group),
  );
}
export const studySites = [
  ...new Set(studyRows("indicadores_regionales").map((r) => String(r.ciudad))),
].sort();
export function studyRate(site: string, group = "intencion") {
  const rows = studyRows("intencion_consumo", site, group);
  return (
    (rows
      .filter((r) =>
        ["Definitivamente sí", "Probablemente sí"].includes(
          String(r.categoria),
        ),
      )
      .reduce((n, r) => n + Number(r.conteo), 0) /
      Number(rows[0].base)) *
    100
  );
}
export const formatPercent = (value: number) =>
  `${new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(value)} %`;
