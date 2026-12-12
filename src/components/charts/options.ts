import type { EChartsCoreOption } from "echarts/core";
import type { Category } from "@/types/data";
import { percent } from "../../utils/format";
function cssToken(name: string): string {
  return typeof document === "undefined"
    ? "#737083"
    : getComputedStyle(document.documentElement)
        .getPropertyValue(name)
        .trim() || "#737083";
}
function palette() {
  return [
    "--violet",
    "--pink",
    "--mint",
    "--blue",
    "--yellow",
    "--lavender",
  ].map(cssToken);
}
const text = {
  fontFamily: "Arial, sans-serif",
  color: cssToken("--muted"),
  fontSize: 12,
};
function displayNumber(value: unknown, unit: string) {
  if (value === null || value === undefined || !Number.isFinite(Number(value)))
    return "No disponible";
  return unit === "%"
    ? percent(Number(value))
    : `${Number(value).toLocaleString("es-PE", { maximumFractionDigits: 2 })}${unit}`;
}
export function bars(
  data: Category[],
  horizontal = true,
  unit = "%",
  labelSpace = 40,
): EChartsCoreOption {
  const option: EChartsCoreOption = {
    color: palette(),
    textStyle: text,
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      valueFormatter: (v: unknown) => displayNumber(v, unit),
    },
    grid: {
      left: horizontal ? 175 : 42,
      right: labelSpace,
      top: 18,
      bottom: 36,
      containLabel: false,
    },
    xAxis: horizontal
      ? {
          type: "value",
          max: unit === "%" ? 100 : undefined,
          splitLine: {
            lineStyle: { color: cssToken("--border"), type: "dashed" },
          },
          axisLabel: {
            formatter: (value: number) => displayNumber(value, unit),
          },
        }
      : {
          type: "category",
          data: data.map((d) => d.name),
          axisTick: { show: false },
          axisLine: { show: false },
          axisLabel: { interval: 0, width: 95, overflow: "break" },
        },
    yAxis: horizontal
      ? {
          type: "category",
          inverse: true,
          data: data.map((d) => d.name),
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: { width: 160, overflow: "truncate" },
        }
      : {
          type: "value",
          splitLine: {
            lineStyle: { color: cssToken("--border"), type: "dashed" },
          },
          axisLabel: {
            formatter: (value: number) => displayNumber(value, unit),
          },
        },
    series: [
      {
        type: "bar",
        barMaxWidth: horizontal ? 24 : 65,
        data: data.map((d, i) => ({
          value: d.value,
          itemStyle: {
            color: palette()[i % palette().length],
            borderRadius: horizontal ? [0, 5, 5, 0] : [5, 5, 0, 0],
          },
        })),
        label: {
          show: true,
          position: horizontal ? "right" : "top",
          formatter: (params: unknown) =>
            displayNumber((params as { value: unknown }).value, unit),
          color: cssToken("--muted"),
          fontSize: 12,
        },
      },
    ],
  };
  return {
    baseOption: option,
    media: [
      {
        query: { maxWidth: 400 },
        option: {
          grid: {
            left: horizontal ? 140 : 42,
            right: Math.max(35, labelSpace),
            bottom: 45,
          },
          xAxis: horizontal
            ? { splitNumber: 2, axisLabel: { fontSize: 11 } }
            : { axisLabel: { width: 58, fontSize: 11, overflow: "break" } },
          yAxis: horizontal
            ? { axisLabel: { width: 125, fontSize: 11 } }
            : { axisLabel: { fontSize: 11 } },
        },
      },
    ],
  };
}
export function lines(
  labels: string[],
  series: { name: string; values: number[] }[],
  area = false,
): EChartsCoreOption {
  return {
    color: palette(),
    textStyle: text,
    tooltip: {
      trigger: "axis",
      valueFormatter: (v: unknown) =>
        `S/ ${Number(v).toLocaleString("es-PE", { maximumFractionDigits: 0 })}`,
    },
    legend: { bottom: 0, icon: "circle", textStyle: text },
    grid: { left: 75, right: 20, top: 20, bottom: 60 },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: labels,
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: cssToken("--border"), type: "dashed" } },
      axisLabel: {
        formatter: (v: number) =>
          Math.abs(v) >= 1000 ? `${v / 1000}k` : String(v),
      },
    },
    series: series.map((s) => ({
      name: s.name,
      type: "line",
      smooth: 0.25,
      showSymbol: false,
      lineStyle: { width: 3 },
      areaStyle: area ? { opacity: 0.07 } : undefined,
      data: s.values,
    })),
  };
}
