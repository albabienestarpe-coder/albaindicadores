"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { BarChart, PieChart, LineChart, HeatmapChart } from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  LegendScrollComponent,
  GraphicComponent,
  VisualMapComponent,
  TimelineComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption } from "echarts/core";
echarts.use([
  BarChart,
  PieChart,
  LineChart,
  HeatmapChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  LegendScrollComponent,
  GraphicComponent,
  VisualMapComponent,
  TimelineComponent,
  CanvasRenderer,
]);
export default function ChartCanvas({
  option,
  label,
  onReady,
}: {
  option: EChartsCoreOption;
  label: string;
  onReady?: (chart: echarts.EChartsType | null) => void;
}) {
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!element.current) return;
    const chart = echarts.init(element.current, null, { renderer: "canvas" });
    chart.setOption(option);
    onReady?.(chart);
    const resize = new ResizeObserver(() => chart.resize());
    resize.observe(element.current);
    return () => {
      resize.disconnect();
      onReady?.(null);
      chart.dispose();
    };
  }, [option, onReady]);
  return (
    <div ref={element} className="chart-canvas" role="img" aria-label={label} />
  );
}
