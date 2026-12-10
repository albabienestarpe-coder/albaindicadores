"use client";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { EChartsCoreOption, EChartsType } from "echarts/core";
import Papa from "papaparse";
import { Download, Maximize2, Table2, X, ImageDown } from "lucide-react";
import { download } from "@/utils/format";
import { indicatorHelp } from "../../config/indicatorHelp";
const Canvas = dynamic(() => import("./ChartCanvas"), {
  ssr: false,
  loading: () => <div className="skeleton chart-canvas" />,
});
type Props = {
  title: string;
  subtitle: string;
  option: EChartsCoreOption;
  rows: Record<string, string | number>[];
  source?: string;
  insight?: string;
  tag?: string;
  size?: "regular" | "tall" | "large";
  explanation?: string;
};
export function ChartCard({
  title,
  subtitle,
  option,
  rows,
  source = "CSV publicados del estudio",
  insight,
  tag,
  size = "regular",
  explanation,
}: Props) {
  const [table, setTable] = useState(false),
    [expanded, setExpanded] = useState(false);
  const chart = useRef<EChartsType | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onReady = useCallback((c: EChartsType | null) => {
    chart.current = c;
  }, []);
  useEffect(() => {
    if (expanded) dialog.current?.showModal();
    else dialog.current?.close();
  }, [expanded]);
  const exportImage = () => {
    const url = chart.current?.getDataURL({
      type: "png",
      pixelRatio: 2,
      backgroundColor: "#fff",
    });
    if (url) {
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title}.png`;
      a.click();
    }
  };
  const body = (
    <>
      <div className="chart-heading">
        <div>
          <div className="title-with-tag">
            <h2 id={expanded ? titleId : undefined}>{title}</h2>
            {tag && <span className="soft-tag">{tag}</span>}
          </div>
          <p>{subtitle}</p>
        </div>
        <div className="chart-actions">
          <button
            className={`icon-button ${table ? "selected" : ""}`}
            aria-label={`Ver ${table ? "gráfico" : "tabla"}: ${title}`}
            title="Ver datos"
            onClick={() => setTable(!table)}
          >
            <Table2 size={16} />
          </button>
          <button
            className="icon-button"
            aria-label={`Exportar CSV: ${title}`}
            title="Exportar CSV"
            onClick={() =>
              download(
                Papa.unparse(rows, { escapeFormulae: true }),
                `${title}.csv`,
              )
            }
          >
            <Download size={16} />
          </button>
          <button
            className="icon-button"
            aria-label={`Exportar imagen: ${title}`}
            title="Exportar imagen"
            onClick={exportImage}
          >
            <ImageDown size={16} />
          </button>
          <button
            className="icon-button"
            aria-label={
              expanded ? "Cerrar gráfico ampliado" : `Ampliar: ${title}`
            }
            title={expanded ? "Cerrar" : "Ampliar"}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? <X size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>
      </div>
      <p className="indicator-explanation chart-explanation">
        {explanation ?? indicatorHelp(title)}
      </p>
      {table ? (
        <div className="data-table">
          <table>
            <thead>
              <tr>
                {Object.keys(rows[0] ?? {}).map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  {Object.values(r).map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Canvas
          option={option}
          label={`${title}. ${subtitle}. Los datos también están disponibles en tabla.`}
          onReady={onReady}
        />
      )}
      {insight && <p className="chart-insight">{insight}</p>}
      <p className="chart-source">Fuente: {source}</p>
    </>
  );
  return (
    <section
      className={`chart-card${size === "regular" ? "" : ` chart-card-${size}`}`}
    >
      {!expanded && body}
      <dialog
        className="chart-dialog"
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={() => setExpanded(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setExpanded(false);
        }}
      >
        {expanded && body}
      </dialog>
    </section>
  );
}
