"use client";
import {
  indicatorQuestions,
  analysisIndicatorHelp,
} from "../../config/indicatorHelp";
import { CommercialRegional } from "./Commercial";
import { useState } from "react";
import { Info } from "lucide-react";
import type { Catalog } from "../../types/data";
import { ChartCard } from "../../components/charts/ChartCard";
import { Empty } from "../../components/common/Empty";
import { bars } from "../../components/charts/options";
import { PeruSelector } from "./PeruSelector";
import { QuestionChart } from "./QuestionChart";
import { isHighConceptRating } from "./studySummary";
import {
  analysisSites,
  groupTitles,
  humanize,
  indicatorTitles,
  indicatorValue,
  isPositive,
  metricRow,
  optionalNumber,
  question,
  rate,
} from "./data";

export function Regional({ catalog }: { catalog: Catalog }) {
  const sites = analysisSites(catalog),
    [selected, setSelected] = useState<string[]>(sites);
  const indicators = [
    ...new Set(
      (catalog.indicadores_regionales?.rows ?? []).map((r) =>
        String(r.indicador),
      ),
    ),
  ];
  const [chosen, setChosen] = useState("aceptacion");
  const criterion = indicators.includes(chosen) ? chosen : indicators[0];
  const detailValue = indicatorQuestions[criterion];
  const data = selected.map((site) => {
    const row = metricRow(catalog, site, criterion),
      q =
        criterion === "interes"
          ? question(catalog, site, "intencion_consumo", "interes")
          : criterion === "aceptacion"
            ? question(catalog, site, "intencion_consumo", "intencion")
            : criterion === "aceptacion_concepto"
              ? question(catalog, site, "intencion_consumo", "aceptacion")
              : null;
    const value = q
      ? rate(
          q,
          criterion === "aceptacion_concepto"
            ? isHighConceptRating
            : isPositive,
        )
      : optionalNumber(row?.valor);
    return { site, row, q, value };
  });
  const chartData = data
    .filter((d): d is typeof d & { value: number } => d.value !== null)
    .sort((a, b) => b.value - a.value)
    .map((d) => ({ name: d.site, value: d.value, count: 0 }));
  const unit = data.find((d) => d.row)?.row?.unidad === "porcentaje" ? "%" : "";
  return (
    <>
      <PeruSelector sites={sites} selected={selected} onChange={setSelected} />
      <CommercialRegional catalog={catalog} selected={selected} />
      <div className="comparison-controls">
        <label className="select-field">
          Indicador
          <select value={criterion} onChange={(e) => setChosen(e.target.value)}>
            {indicators.map((id) => (
              <option key={id} value={id}>
                {indicatorTitles[id] ?? humanize(id)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="notice">
        <Info size={18} />
        <p>
          Las sedes se comparan de forma independiente. Cada porcentaje usa la
          base de su pregunta. Las opciones textuales no se convierten en
          valores numéricos; consulta sus preferencias para interpretarlas.
        </p>
      </div>
      {selected.length ? (
        <>
          <ChartCard
            title="Comparación entre sedes"
            explanation={`Cada barra representa una sede y permite comparar ${(indicatorTitles[criterion] ?? humanize(criterion ?? "indicador")).toLowerCase()}. ${analysisIndicatorHelp(criterion)} Las diferencias describen el estudio, no garantizan ventas ni rentabilidad.`}
            subtitle={`${indicatorTitles[criterion] ?? humanize(criterion ?? "indicador")} · ${unit || String(data.find((d) => d.row)?.row?.unidad ?? "unidad publicada")}`}
            option={bars(chartData, true, unit)}
            rows={data.map((d) => ({
              Sede: d.site,
              "Valor numérico":
                d.value === null
                  ? "No numérico o no disponible"
                  : Math.round(d.value * 100) / 100,
              "Valor publicado": d.row
                ? indicatorValue(d.row)
                : "No disponible",
              Base:
                d.q?.bases.length === 1
                  ? d.q.bases[0]
                  : "No especificada para este indicador",
            }))}
            source={catalog.indicadores_regionales?.source}
            insight="El orden describe el indicador seleccionado; no representa un ranking de rentabilidad. Los registros y bases del concepto pueden proceder de preguntas distintas."
            size="tall"
          />
          {!detailValue && (
            <p className="notice">
              Este indicador resume registros o una variable publicada sin
              pregunta desglosada asociada; no corresponde mostrar una
              distribución de respuestas.
            </p>
          )}
          {detailValue && (
            <>
              <div className="chart-grid">
                {selected.map((site) => (
                  <QuestionChart
                    key={site}
                    catalog={catalog}
                    site={site}
                    q={question(
                      catalog,
                      site,
                      detailValue.id,
                      detailValue.group,
                    )}
                    title={`${groupTitles[detailValue.group] ?? humanize(detailValue.group)} · ${site}`}
                  />
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <Empty
          title="Selecciona una sede"
          text="Elige las sedes que deseas comparar."
        />
      )}
    </>
  );
}
