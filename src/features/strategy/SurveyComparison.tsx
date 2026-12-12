"use client";
import { useState, type CSSProperties } from "react";
import type { EChartsCoreOption } from "echarts/core";
import type { Catalog } from "@/types/data";
import { PeruSelector } from "@/features/analysis/PeruSelector";
import { ChartCard } from "@/components/charts/ChartCard";
import { DesignGallery } from "@/features/analysis/DesignGallery";
import { baseLabel } from "@/features/analysis/data";
import { percent } from "@/utils/format";
import { reportSites } from "./data";
import {
  averagePreferenceRanking,
  surveyComparison,
  surveyTopics,
} from "./surveyPreferences";

export function SurveyComparison({
  catalog,
  city,
  branding,
}: {
  catalog: Catalog;
  city: string;
  branding: boolean;
}) {
  const [selected, setSelected] = useState<string[]>([
    reportSites.includes(city) ? city : reportSites[0],
  ]);
  const [topicId, setTopicId] = useState<string>(
    branding ? "identidad" : "precio",
  );
  const topic = surveyTopics.find((t) => t.id === topicId)!;
  const results = surveyComparison(catalog, selected, topicId);
  const ranking = averagePreferenceRanking(results);
  const complete = ranking.filter((r) => r.average !== null);
  const incomplete = ranking.filter((r) => r.average === null);
  const leaders = complete.filter((r) => r.position === 1 && r.average! > 0);
  const option: EChartsCoreOption = {
    color: ["#9b72d5"],
    textStyle: {
      fontFamily: "Arial, sans-serif",
      color: "#737083",
      fontSize: 12,
    },
    grid: { left: 12, right: 80, top: 15, bottom: 60, containLabel: true },
    tooltip: {
      trigger: "axis",
      renderMode: "richText",
      valueFormatter: (v: unknown) => (typeof v === "number" ? percent(v) : ""),
    },
    xAxis: {
      type: "value",
      min: 0,
      max: 100,
      splitNumber: 4,
      name: "Promedio (%)",
      nameLocation: "middle",
      nameGap: 28,
      axisLabel: { hideOverlap: true },
    },
    yAxis: {
      type: "category",
      inverse: true,
      data: complete.map((r) => r.name),
      axisLabel: { width: 135, overflow: "break", lineHeight: 16 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: "Promedio",
        type: "bar",
        barMaxWidth: 28,
        data: complete.map((r) => ({
          value: r.average,
          itemStyle: { color: r.position === 1 ? "#9b72d5" : "#d6c5ee" },
        })),
        label: {
          show: true,
          position: "right",
          formatter: (params: unknown) =>
            percent(Number((params as { value: number }).value)),
        },
        itemStyle: { borderRadius: [0, 4, 4, 0] },
      },
    ],
  };
  const height = Math.max(330, complete.length * 52 + 100);
  return (
    <div className="analysis-view strategic-report survey-comparison">
      <PeruSelector
        sites={reportSites}
        selected={selected}
        onChange={setSelected}
      />
      <section className="simulator-start">
        <h2>Compara las preferencias entre sedes</h2>
        <div className="survey-selectors">
          <label className="select-field">
            Aspecto a comparar
            <select
              aria-label="Aspecto a comparar"
              value={topicId}
              onChange={(e) => setTopicId(e.target.value)}
            >
              {surveyTopics.map((t, i) => (
                <option key={t.id} value={t.id}>
                  {i + 1}. {t.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      {selected.length === 0 ? (
        <p className="notice" role="status">
          Selecciona al menos una sede para comparar sus preferencias.
        </p>
      ) : (
        <>
          <section
            className="chart-card survey-average-summary"
            aria-label="Resultado conjunto de las sedes seleccionadas"
          >
            <h2>{topic.label} · resultado conjunto</h2>
            <p>
              Promedio simple de los porcentajes de cada opción entre las{" "}
              {selected.length} sedes seleccionadas. Cada sede tiene el mismo
              peso, independientemente de su número de encuestados.
            </p>
            <div className="fact-card survey-average-leader">
              <span>
                {leaders.length > 1
                  ? "Empate en el mayor promedio"
                  : "Opción con mayor promedio"}
              </span>
              <strong>
                {leaders.map((r) => r.name).join(" / ") ||
                  "Sin preferencias positivas con datos completos"}
              </strong>
              {leaders.length > 0 && (
                <p className="average-value">
                  {percent(leaders[0].average!)} de promedio · {selected.length}{" "}
                  sedes
                </p>
              )}
              {leaders.some((r) => r.ambiguous) && (
                <p>
                  La opción más elegida es una respuesta ambigua y no se asigna
                  a ninguna imagen numerada.
                </p>
              )}
            </div>
            <ol className="survey-average-ranking">
              {complete.map((r) => (
                <li key={r.key} data-average-option={r.key}>
                  <span>
                    {r.position}. {r.name}
                  </span>
                  <strong>{percent(r.average!)}</strong>
                </li>
              ))}
            </ol>
            {incomplete.length > 0 && (
              <div className="notice" role="status">
                <p>
                  Hay opciones sin datos en todas las sedes seleccionadas. No se
                  sustituyen por cero ni se incluyen en el ranking; el mayor
                  promedio se refiere a las opciones con datos completos.
                </p>
                {incomplete.map((r) => (
                  <p key={r.key}>
                    {r.name}: disponible en {r.coverage} de {r.sites} sedes.
                    Falta: {r.missingSites.join(", ")}.
                  </p>
                ))}
              </div>
            )}
          </section>
          <details className="document-context">
            <summary>Ver preferencias originales por sede</summary>
            <section
              aria-label="Opción más elegida por sede"
              className="survey-winners fact-grid"
            >
              {results.map(({ site, q, leaders }) => (
                <article
                  key={site}
                  className="fact-card survey-winner"
                  data-site={site}
                >
                  <h3>{site}</h3>
                  <span>
                    {leaders.length > 1
                      ? "Empate entre las opciones más elegidas"
                      : "Opción más elegida"}
                  </span>
                  <strong>
                    {leaders.map((d) => d.name).join(" / ") ||
                      "Sin respuestas publicadas"}
                  </strong>
                  {leaders.map((d) => (
                    <p key={d.name}>
                      {d.name}: {d.count} respuestas · {percent(d.value)} · base{" "}
                      {d.base}
                    </p>
                  ))}
                  <small>{baseLabel(q)}</small>
                  {leaders.some((d) => d.ambiguous) && (
                    <p>
                      La respuesta más frecuente es ambigua; no se asigna a una
                      imagen numerada.
                    </p>
                  )}
                </article>
              ))}
            </section>
          </details>
          {complete.length > 0 && (
            <div
              className="survey-comparison-chart"
              style={
                { "--survey-chart-height": `${height}px` } as CSSProperties
              }
            >
              <ChartCard
                title={`${topic.label} · ranking del promedio`}
                subtitle="Promedio de porcentajes de las sedes seleccionadas"
                option={option}
                rows={complete.map((r) => ({
                  Alternativa: r.name,
                  Promedio: r.average!,
                  Sedes: r.sites,
                  Puesto: r.position!,
                }))}
                source={`${topic.dataset}.csv · grupo ${topic.group}`}
                explanation="Promedio = suma de los porcentajes de la opción en cada sede / número de sedes seleccionadas. Ranking de mayor a menor; todas las sedes pesan igual. Solo se incluyen opciones con datos en todas las sedes seleccionadas."
                insight="Las preferencias describen las respuestas recogidas; no garantizan ventas ni prueban diferencias estadísticas entre sedes."
                visualOnly
              />
            </div>
          )}
          {topic.dataset === "preferencias_diseno" && (
            <p className="notice">
              Las imágenes siguientes conservan los votos originales de cada
              sede; el ranking conjunto por promedio se muestra arriba.
            </p>
          )}
          {topic.dataset === "preferencias_diseno" &&
            results.map(({ site, q }) => (
              <section
                className="chart-card survey-site-images"
                data-question={topic.group}
                data-site={site}
                key={`${site}|${topicId}`}
              >
                <h2>
                  {site} · {topic.label}
                </h2>
                <DesignGallery q={q} site={site} executive />
              </section>
            ))}
        </>
      )}
    </div>
  );
}
