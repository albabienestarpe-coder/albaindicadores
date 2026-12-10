import type { EChartsCoreOption } from "echarts/core";
import { bars } from "../../components/charts/options";
import { percent } from "../../utils/format";
import { isPositive, rate, type Question } from "./data";
type TooltipItem = { dataIndex: number };
export function questionBars(q: Question): EChartsCoreOption {
  const option = bars(q.data, true);
  const base = option.baseOption as EChartsCoreOption;
  const series = base.series as { label: Record<string, unknown> }[];
  series[0].label.formatter = (params: unknown) =>
    percent(Number((params as { value: number }).value));
  base.tooltip = {
    trigger: "axis",
    renderMode: "richText",
    axisPointer: { type: "shadow" },
    formatter: (params: unknown) => {
      const p = (Array.isArray(params) ? params[0] : params) as TooltipItem;
      const d = q.data[p.dataIndex];
      return d
        ? `${d.name}\n${d.count} respuestas · base ${d.base}\n${percent(d.value)}${d.ambiguous ? "\nOpción ambigua" : ""}`
        : "";
    },
  };
  return option;
}
export function intentionDonut(q: Question): EChartsCoreOption {
  const positive = rate(q, isPositive);
  return {
    color: [
      "--violet",
      "--pink",
      "--mint",
      "--blue",
      "--yellow",
      "--lavender",
    ].map((token) =>
      typeof document === "undefined"
        ? "#737083"
        : getComputedStyle(document.documentElement)
            .getPropertyValue(token)
            .trim(),
    ),
    tooltip: {
      trigger: "item",
      renderMode: "richText",
      formatter: (params: unknown) => {
        const d = q.data[(params as TooltipItem).dataIndex];
        return d
          ? `${d.name}\n${d.count} respuestas · base ${d.base}\n${percent(d.value)}`
          : "";
      },
    },
    legend: {
      type: "scroll",
      bottom: 0,
      icon: "circle",
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { fontSize: 12, color: "#737083" },
    },
    graphic: [
      {
        type: "text",
        left: "center",
        top: "39%",
        style: {
          text: positive === null ? "Sin agregado" : percent(positive),
          fontSize: 30,
          fontWeight: 600,
          fill: "#181528",
        },
      },
      {
        type: "text",
        left: "center",
        top: "55%",
        style: { text: "intención positiva", fontSize: 12, fill: "#737083" },
      },
    ],
    series: [
      {
        type: "pie",
        radius: ["61%", "78%"],
        center: ["50%", "44%"],
        padAngle: 3,
        itemStyle: { borderRadius: 5 },
        label: { show: false },
        data: q.data.map((d) => ({ name: d.name, value: d.count })),
      },
    ],
  };
}
