"use client";
import { useState } from "react";
import { Users, Wallet, TrendingUp, Clock3 } from "lucide-react";
import type { Catalog, Row } from "@/types/data";
import { PeruSelector } from "@/features/analysis/PeruSelector";
import { Metric } from "@/components/cards/Metric";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars } from "@/components/charts/options";
import {
  periods,
  resultSites,
  resultRecord,
  packageRecords,
  comparisonRecords,
  comparableIndicators,
  type Period,
  type ResultIndicator,
} from "./results";

const amount = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const decimal = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 4 });
export const display = (v: unknown, currency = false) =>
  typeof v === "number"
    ? currency
      ? amount.format(v)
      : decimal.format(v)
    : "No disponible";
function ResultChart({
  title,
  data,
  unit = "",
  source = "resultados_rentabilidad.csv",
  explanation,
}: {
  title: string;
  data: { name: string; value: number }[];
  unit?: string;
  source?: string;
  explanation: string;
}) {
  const option = bars(
    data.map((d) => ({ ...d, count: 0 })),
    true,
    unit,
    90,
  );
  // Tooltip formatting displays the stored CSV number without deriving values.
  const base = option.baseOption as Record<string, unknown>;
  const axis = base.xAxis as Record<string, unknown>;
  axis.splitNumber = 3;
  axis.name =
    unit === " sesiones"
      ? "Sesiones"
      : unit === " meses"
        ? "Meses"
        : "Soles (S/)";
  axis.nameLocation = "middle";
  axis.nameGap = 30;
  axis.axisLabel = {
    hideOverlap: true,
    formatter: (value: number) =>
      new Intl.NumberFormat("es-PE", {
        notation: "compact",
        maximumFractionDigits: 1,
      }).format(value),
  };
  base.grid = { left: 12, right: 125, top: 20, bottom: 52, containLabel: true };
  option.media = [
    {
      query: { maxWidth: 500 },
      option: {
        grid: { left: 8, right: 100, bottom: 52, containLabel: true },
        xAxis: {
          splitNumber: 2,
          axisLabel: { hideOverlap: true, fontSize: 11 },
        },
        yAxis: { axisLabel: { width: 90, overflow: "truncate", fontSize: 11 } },
      },
    },
  ];
  base.tooltip = {
    trigger: "axis",
    valueFormatter: (v: unknown) =>
      `${display(v, unit === " S/")}${unit === " S/" ? "" : unit}`,
  };
  const series = base.series as { label: Record<string, unknown> }[];
  series[0].label = {
    ...series[0].label,
    formatter: (params: { value: number }) =>
      `${display(params.value, unit === " S/")}${unit === " S/" ? "" : unit}`,
  };
  return (
    <ChartCard
      title={title}
      subtitle="Resultados precalculados · valores del CSV"
      option={option}
      rows={data.map((d) => ({ Concepto: d.name, Valor: d.value }))}
      source={source}
      explanation={explanation}
      visualOnly
    />
  );
}
const points = (r: Row, fields: [string, string][]) =>
  fields
    .filter(([key]) => typeof r[key] === "number")
    .map(([key, name]) => ({ name, value: Number(r[key]) }));
export function ResultsView({
  catalog: c,
  section,
  city,
  individual = false,
  allIndicators = false,
}: {
  catalog: Catalog;
  section: string;
  city?: string;
  individual?: boolean;
  allIndicators?: boolean;
}) {
  const sites = resultSites(c);
  const [selected, setSelected] = useState<string[]>(() =>
    individual
      ? sites.filter((s) => s.name === city).map((s) => s.id)
      : sites.map((s) => s.id),
  );
  const [period, setPeriod] = useState<Period>("mes");
  const [indicator, setIndicator] = useState<ResultIndicator>(
    "ganancia_operativa_pen",
  );
  const compare = section === "comparativo",
    record = resultRecord(c, selected, period);
  const indicators = allIndicators
    ? comparableIndicators
    : comparableIndicators.filter(([key]) => key === indicator);
  const packages =
    selected.length === 1 ? packageRecords(c, selected[0], period) : [];
  const kpis: [string, string, string, typeof Wallet][] = record
    ? [
        [
          "Clientes estimados",
          display(record.sesiones),
          "Sesiones de servicio en el periodo seleccionado.",
          Users,
        ],
        [
          "Ingresos",
          display(record.ingresos_pen, true),
          "Ingresos precalculados para la selección.",
          Wallet,
        ],
        [
          "Gastos",
          display(record.gastos_pen, true),
          "Alquiler y sueldos incluidos en el archivo.",
          Wallet,
        ],
        [
          "Ganancia operativa",
          display(record.ganancia_operativa_pen, true),
          "Resultado operativo publicado para el periodo.",
          TrendingUp,
        ],
        [
          "Capital inicial requerido",
          display(record.capital_inicial_pen, true),
          "Capital del escenario; no cambia de escala con el periodo.",
          Wallet,
        ],
        [
          "Reserva de liquidez",
          display(record.reserva_liquidez_pen, true),
          "Reserva publicada; no se convierte entre periodos.",
          Wallet,
        ],
        [
          "Tiempo de recuperación del capital",
          record.recuperacion_meses === null &&
          record.recuperacion_dias === null
            ? "No disponible"
            : `${display(record.recuperacion_meses)} meses · ${display(record.recuperacion_dias)} días`,
          "Plazo publicado; se conserva al cambiar el periodo.",
          Clock3,
        ],
      ]
    : [];
  return (
    <div className="prediction-view published-results">
      <PeruSelector
        sites={sites.map((s) => s.name)}
        selected={sites
          .filter((s) => selected.includes(s.id))
          .map((s) => s.name)}
        onChange={(names) =>
          setSelected(
            sites.filter((s) => names.includes(s.name)).map((s) => s.id),
          )
        }
      />
      <section className="simulator-start">
        <span className="eyebrow">RESULTADOS PRECALCULADOS</span>
        <h2>
          {compare
            ? "Comparar las sedes seleccionadas"
            : "Resultados de tu selección"}
        </h2>
        <div className="result-selectors">
          <label className="select-field">
            Periodo
            <select
              aria-label="Periodo de resultados"
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
            >
              {periods.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {compare && !allIndicators && (
            <label className="select-field">
              Indicador
              <select
                aria-label="Indicador comparativo"
                value={indicator}
                onChange={(e) =>
                  setIndicator(e.target.value as ResultIndicator)
                }
              >
                {comparableIndicators.map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <p className="result-selection" aria-live="polite">
          {selected.length
            ? sites
                .filter((s) => selected.includes(s.id))
                .map((s) => s.name)
                .join(" · ")
            : "Selecciona al menos una sede para consultar resultados."}
        </p>
      </section>
      {selected.length > 0 &&
        (compare ? (
          <div
            className={
              allIndicators ? "chart-grid result-comparison-grid" : undefined
            }
          >
            {indicators.map(([key, label, unit]) => {
              const compared = comparisonRecords(c, selected, period, key);
              return (
                <div key={key}>
                  <ResultChart
                    title={`Comparativo: ${label}`}
                    data={compared.map((r) => ({
                      name: String(r.sedes),
                      value: Number(r[key]),
                    }))}
                    unit={unit}
                    explanation={
                      key === "recuperacion_meses"
                        ? "Registros individuales del CSV, ordenados de menor a mayor tiempo de recuperación. No se calculan resultados nuevos."
                        : "Registros individuales del CSV, ordenados de mayor a menor según el indicador. No se suman ni recalculan importes."
                    }
                  />
                  {selected
                    .filter(
                      (id) =>
                        !compared.some((r) => String(r.seleccion_id) === id),
                    )
                    .map((id) => (
                      <p key={id} className="notice">
                        {sites.find((s) => s.id === id)?.name}: {label} no
                        disponible en el CSV para este periodo.
                      </p>
                    ))}
                </div>
              );
            })}
          </div>
        ) : record ? (
          <>
            <div className="metrics">
              {kpis.map(([label, value, detail, icon]) => (
                <Metric
                  key={label}
                  label={label}
                  value={value}
                  detail={detail}
                  icon={icon}
                  source="resultados_rentabilidad.csv"
                  visualOnly
                />
              ))}
            </div>
            <div className="chart-grid">
              <ResultChart
                title="Ingresos, gastos y ganancia operativa"
                data={points(record, [
                  ["ingresos_pen", "Ingresos"],
                  ["gastos_pen", "Gastos"],
                  ["ganancia_operativa_pen", "Ganancia operativa"],
                ])}
                unit=" S/"
                explanation="Importes exactos del registro de la combinación y periodo seleccionados."
              />
              <ResultChart
                title="Distribución de gastos"
                data={points(record, [
                  ["alquiler_pen", "Alquiler"],
                  ["sueldos_pen", "Sueldos"],
                ])}
                unit=" S/"
                explanation="Alquiler y sueldos publicados para esta combinación; no incluye costos adicionales pendientes."
              />
              <ResultChart
                title="Ganancia proyectada por periodo"
                data={periods.flatMap(([id, label]) => {
                  const r = resultRecord(c, selected, id);
                  return typeof r?.ganancia_operativa_pen === "number"
                    ? [{ name: label, value: r.ganancia_operativa_pen }]
                    : [];
                })}
                unit=" S/"
                explanation="Los tres registros precalculados de la misma combinación: día, mes y año. Son escalas de periodo, no una serie de crecimiento."
              />
            </div>
            {packages.length > 0 && (
              <section className="package-results">
                <h2>Resultados por paquete · {String(record.sedes)}</h2>
                <div className="chart-grid">
                  <ResultChart
                    title="Sesiones estimadas por paquete"
                    data={packages
                      .filter((r) => typeof r.sesiones === "number")
                      .map((r) => ({
                        name: String(r.paquete),
                        value: Number(r.sesiones),
                      }))}
                    source="resultados_paquetes.csv"
                    unit=" sesiones"
                    explanation="Sesiones publicadas por paquete, filtradas por sede y periodo."
                  />
                  <ResultChart
                    title="Ingresos por paquete"
                    data={packages
                      .filter((r) => typeof r.ingresos_pen === "number")
                      .map((r) => ({
                        name: String(r.paquete),
                        value: Number(r.ingresos_pen),
                      }))}
                    source="resultados_paquetes.csv"
                    unit=" S/"
                    explanation="Ingresos exactos del archivo de paquetes. No se derivan de precio ni sesiones."
                  />
                </div>
                <div className="fact-grid">
                  {packages.map((r) => (
                    <article className="fact-card" key={String(r.paquete)}>
                      <strong>{String(r.paquete)}</strong>
                      <p>
                        {display(r.precio_pen, true)} ·{" "}
                        {display(r.duracion_min)} minutos
                      </p>
                      <span>
                        {display(r.sesiones)} sesiones ·{" "}
                        {display(r.ingresos_pen, true)}
                      </span>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        ) : (
          <p className="notice" role="status">
            No hay un registro precalculado para esta combinación y periodo. No
            se estiman ni suman valores.
          </p>
        ))}
      <aside className="result-methodology">
        <h3>Sobre esta proyección preliminar</h3>
        <p>
          Escenario calculado fuera de la aplicación: exposición comercial del
          10%, captación efectiva del 2% e intención de consumo de las encuestas
          por sede. Considera seis sillones de S/10,000 por sede; paquetes de
          S/10, S/15 y S/20 con distribución estimada de 33%, 34% y 33%; y
          cuatro meses de reserva de liquidez.
        </p>
        <p>
          Los gastos incluyen alquiler y sueldos. No incluyen costos adicionales
          pendientes de confirmación. Los resultados no constituyen ventas
          reales ni ganancias garantizadas.
        </p>
        <small>
          Fuente: resultados_rentabilidad.csv y resultados_paquetes.csv. La
          aplicación solo lee, filtra, ordena, formatea y visualiza los
          registros.
        </small>
      </aside>
    </div>
  );
}
