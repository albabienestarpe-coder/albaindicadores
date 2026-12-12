"use client";
import dynamic from "next/dynamic";
import { useMemo, useCallback } from "react";
import type { EChartsType, EChartsCoreOption } from "echarts/core";
import type { AnalysisCategory } from "./data";
import { percent } from "../../utils/format";
import { IndicatorInfo } from "../../components/common/IndicatorInfo";
const Canvas = dynamic(() => import("../../components/charts/ChartCanvas"), {
  ssr: false,
  loading: () => <div className="skeleton chart-canvas" />,
});
export function VoiceCategoryChart({
  data,
  onSelect,
  selected,
  explanation,
}: {
  data: AnalysisCategory[];
  onSelect: (category: AnalysisCategory) => void;
  selected: string;
  explanation: string;
}) {
  const sorted = useMemo(
    () =>
      [...data].sort(
        (a, b) => b.count - a.count || a.name.localeCompare(b.name, "es"),
      ),
    [data],
  );
  const ready = useCallback(
    (chart: EChartsType | null) => {
      chart?.on("click", (params) => {
        const category = sorted[params.dataIndex];
        if (category) onSelect(category);
      });
    },
    [sorted, onSelect],
  );
  const option = useMemo<EChartsCoreOption>(() => {
    const color = (token: string) =>
      typeof document === "undefined"
        ? "#737083"
        : getComputedStyle(document.documentElement)
            .getPropertyValue(token)
            .trim();
    return {
      tooltip: {
        trigger: "item",
        renderMode: "richText",
        formatter: (params: unknown) => {
          const d = sorted[(params as { dataIndex: number }).dataIndex];
          return `${d.name}\n${d.count} menciones · ${percent(d.value)}\nHaz clic para ver respuestas`;
        },
      },
      grid: { left: 190, right: 45, top: 12, bottom: 35 },
      xAxis: {
        type: "value",
        axisLabel: {
          formatter: (value: number) => percent(value),
          fontSize: 11,
        },
        splitLine: { lineStyle: { color: color("--border"), type: "dashed" } },
      },
      yAxis: {
        type: "category",
        inverse: true,
        data: sorted.map((d) => d.name),
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { width: 175, overflow: "truncate", fontSize: 12 },
      },
      series: [
        {
          type: "bar",
          barMaxWidth: 23,
          cursor: "pointer",
          label: {
            show: true,
            position: "right",
            formatter: (params: unknown) =>
              percent(Number((params as { value: number }).value)),
            fontSize: 11,
          },
          data: sorted.map((d, i) => ({
            value: d.value,
            itemStyle: {
              color: color(i % 2 ? "--pink" : "--violet"),
              borderRadius: [0, 6, 6, 0],
              opacity: selected && selected !== d.name ? 0.55 : 1,
            },
          })),
          emphasis: {
            itemStyle: { borderColor: color("--violet-dark"), borderWidth: 2 },
          },
        },
      ],
      media: [
        {
          query: { maxWidth: 400 },
          option: {
            grid: { left: 130, right: 40 },
            yAxis: { axisLabel: { width: 118, fontSize: 11 } },
          },
        },
      ],
    };
  }, [sorted, selected]);
  return (
    <div className="voice-bar-chart">
      <IndicatorInfo
        name="Categorías de la voz del consumidor"
        meaning={explanation}
        formula="Menciones de la categoría / respuestas válidas de la pregunta × 100. Las categorías pueden superponerse; no se divide entre el total de menciones."
        source="voz_consumidor.csv"
        base={
          data[0] ? `${data[0].base} respuestas válidas` : "Sin información"
        }
        current={
          sorted[0]
            ? `${sorted[0].name}: ${sorted[0].count} menciones (${percent(sorted[0].value)} de respuestas válidas).`
            : "Sin categorías"
        }
      />
      <p className="indicator-explanation chart-explanation">
        Cada barra representa una categoría. {explanation} Su longitud muestra
        el porcentaje de respuestas válidas que la menciona; las categorías
        pueden superponerse.
      </p>
      <p className="voice-chart-hint">
        Haz clic en una barra para explorar sus respuestas.
      </p>
      <Canvas
        option={option}
        label="Categorías por porcentaje de respuestas válidas. Pulsa una barra o selecciona una categoría para ver el detalle."
        onReady={ready}
      />
      <label className="select-field voice-chart-select">
        Explorar categoría
        <select
          value={selected}
          onChange={(e) => {
            const category = sorted.find((d) => d.name === e.target.value);
            if (category) onSelect(category);
          }}
        >
          <option value="">Selecciona una categoría…</option>
          {sorted.map((d) => (
            <option key={d.name} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </label>
      <p className="chart-insight">
        {sorted[0]
          ? `${sorted[0].name} es la categoría con más menciones: ${sorted[0].count}, equivalente al ${percent(sorted[0].value)} de respuestas válidas. Una respuesta puede aportar varias menciones.`
          : "No hay categorías disponibles."}
      </p>
    </div>
  );
}
