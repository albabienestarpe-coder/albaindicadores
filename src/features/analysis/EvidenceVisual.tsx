"use client";
import { useState } from "react";
import type { Row } from "@/types/data";
import { ChartCard } from "@/components/charts/ChartCard";
import { RecordCards, displayCell } from "@/components/common/RecordCards";
import { IndicatorInfo } from "@/components/common/IndicatorInfo";
import { bars } from "@/components/charts/options";
import { humanize } from "./data";
import { Empty } from "@/components/common/Empty";
export function EvidenceVisual({
  title,
  data,
  source,
  formula = "Valores documentados; no se imputan valores desconocidos.",
  limitations = "Datos pendientes de confirmar; no establecen causalidad ni garantizan ventas.",
}: {
  title: string;
  data: Row[];
  source: string;
  formula?: string;
  limitations?: string;
}) {
  const numeric = [
    ...new Set(
      data.flatMap((r) =>
        Object.keys(r).filter((k) => typeof r[k] === "number"),
      ),
    ),
  ].filter((k) => !/[\b]id$|^base|^pagina|^nivel$|duracion_min/.test(k));
  const [chosen, setChosen] = useState("");
  const key = numeric.includes(chosen) ? chosen : numeric[0];
  const valid = data.filter((r) => typeof r[key] === "number");
  const label = (r: Row, i: number) =>
    [
      r.sede ??
        r.centro_comercial ??
        r.competidor ??
        r.plan ??
        r.categoria ??
        r.hipotesis ??
        r.campo ??
        r.mall_id ??
        `Registro ${i + 1}`,
      r.modulo ?? r.modulo_id,
    ]
      .filter(Boolean)
      .join(" · ");
  const graph = data.length > 1 && valid.length > 0;
  const leader = graph
    ? [...valid].sort((a, b) => Number(b[key]) - Number(a[key]))[0]
    : null;
  return (
    <div className="evidence-visual">
      {graph ? (
        <>
          <label className="select-field">
            Comparar
            <select
              aria-label={`Indicador: ${title}`}
              value={key}
              onChange={(e) => setChosen(e.target.value)}
            >
              {numeric.map((k) => (
                <option key={k} value={k}>
                  {humanize(k)}
                </option>
              ))}
            </select>
          </label>
          <ChartCard
            title={title}
            subtitle={`${humanize(key)} · ${valid.length} registros con valor disponible`}
            explanation={`${formula} ${limitations}`}
            source={source}
            rows={data.map((r) =>
              Object.fromEntries(
                Object.entries(r).map(([k, v]) => [k, displayCell(v)]),
              ),
            )}
            option={bars(
              data.map((r, i) => ({
                name: label(r, i),
                value: typeof r[key] === "number" ? r[key] : null,
                count: 0,
              })) as { name: string; value: number; count: number }[],
              true,
              "",
            )}
            insight={
              leader
                ? `${label(leader, data.indexOf(leader))} registra ${displayCell(leader[key])} en ${humanize(key).toLowerCase()}. ${data.length - valid.length} registros no tienen valor numérico; no se consideran cero.`
                : "No hay información comparable."
            }
            size={data.length > 6 ? "tall" : "regular"}
          />
        </>
      ) : (
        <section className="chart-card commercial-card">
          <div className="commercial-heading">
            <h2>{title}</h2>
            <IndicatorInfo
              name={title}
              meaning="Información de las fuentes para la selección actual."
              formula={formula}
              source={source}
              limitations={limitations}
              current={`${data.length} registros disponibles.`}
            />
          </div>
          {!data.length ? (
            <Empty
              title="Sin información"
              text="No hay datos para esta selección."
            />
          ) : data.length === 1 ? (
            <div className="fact-grid">
              {Object.entries(data[0]).map(([k, v]) => (
                <article className="fact-card" key={k}>
                  <span>{humanize(k)}</span>
                  <strong>{displayCell(v)}</strong>
                </article>
              ))}
            </div>
          ) : (
            <RecordCards rows={data} />
          )}
          <p className="chart-insight">
            {data.length} registros documentados para esta selección. Los campos
            sin información se mantienen pendientes.
          </p>
          <p className="chart-source">Fuente: {source}</p>
        </section>
      )}
      {graph && (
        <details className="visual-details">
          <summary>Contexto y observaciones</summary>
          <RecordCards rows={data} />
        </details>
      )}
    </div>
  );
}
