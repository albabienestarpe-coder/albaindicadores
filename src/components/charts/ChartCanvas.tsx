"use client";
import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import {
  BarChart,
  PieChart,
  LineChart,
  HeatmapChart,
  ScatterChart,
  GaugeChart,
  FunnelChart,
  TreemapChart,
} from "echarts/charts";
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  LegendScrollComponent,
  GraphicComponent,
  VisualMapComponent,
  TimelineComponent,
  MarkLineComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption } from "echarts/core";
echarts.use([
  BarChart,
  PieChart,
  LineChart,
  HeatmapChart,
  ScatterChart,
  GaugeChart,
  FunnelChart,
  TreemapChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  LegendScrollComponent,
  GraphicComponent,
  VisualMapComponent,
  TimelineComponent,
  MarkLineComponent,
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
  const instance = useRef<echarts.EChartsType | null>(null);
  useEffect(() => {
    if (!element.current) return;
    const chart = echarts.init(element.current, null, { renderer: "canvas" });
    instance.current = chart;
    const resize = new ResizeObserver(() => chart.resize());
    resize.observe(element.current);
    return () => {
      resize.disconnect();
      instance.current = null;
      chart.dispose();
    };
  }, []);
  useEffect(() => {
    instance.current?.setOption(
      {
        animationDurationUpdate: 400,
        ...option,
        animation: !window.matchMedia("(prefers-reduced-motion: reduce)")
          .matches,
      },
      { notMerge: true },
    );
  }, [option]);
  useEffect(() => {
    onReady?.(instance.current);
    return () => {
      instance.current?.off("click");
      onReady?.(null);
    };
  }, [onReady]);
  return (
    <div ref={element} className="chart-canvas" role="img" aria-label={label} />
  );
}
