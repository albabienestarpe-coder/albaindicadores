"use client";
import { IndicatorInfo } from "../common/IndicatorInfo";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { EChartsCoreOption, EChartsType } from "echarts/core";
import Papa from "papaparse";
import { Download, Maximize2, ListFilter, X, ImageDown } from "lucide-react";
import { RecordCards } from "../common/RecordCards";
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
  visualOnly?: boolean;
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
  visualOnly = false,
}: Props) {
  const [table, setTable] = useState(false),
    [expanded, setExpanded] = useState(false),
    [selected, setSelected] = useState<number | null>(null);
  const chart = useRef<EChartsType | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const onReady = useCallback(
    (c: EChartsType | null) => {
      chart.current = c;
      if (!visualOnly)
        c?.on("click", (p) => {
          if (typeof p.dataIndex === "number") setSelected(p.dataIndex);
        });
    },
    [visualOnly],
  );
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
        {!visualOnly && (
          <div className="chart-actions">
            <IndicatorInfo
              name={title}
              meaning={explanation ?? indicatorHelp(title)}
              formula={explanation ?? indicatorHelp(title)}
              source={source}
              base={subtitle}
              current={
                insight ??
                `${rows.length} alternativas publicadas. Consulta el detalle para ver sus valores.`
              }
            />
            <button
              className={`icon-button ${table ? "selected" : ""}`}
              aria-label={`Ver ${table ? "gráfico" : "detalle"}: ${title}`}
              title="Ver datos"
              onClick={() => setTable(!table)}
            >
              <ListFilter size={16} />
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
        )}
      </div>
      <p className="indicator-explanation chart-explanation">
        {explanation ?? indicatorHelp(title)}
      </p>
      {table ? (
        <RecordCards rows={rows} />
      ) : (
        <Canvas
          option={option}
          label={`${title}. ${subtitle}. Selecciona una categoría o abre el detalle accesible.`}
          onReady={onReady}
        />
      )}
      {selected !== null && rows[selected] && (
        <section
          className="chart-selection"
          aria-label={`Detalle seleccionado: ${title}`}
        >
          <button
            className="button button-plain"
            onClick={() => setSelected(null)}
          >
            Volver al gráfico general
          </button>
          <RecordCards rows={[rows[selected]]} />
        </section>
      )}
      <p className="chart-insight">
        {insight ??
          `${rows.length} registros disponibles. Selecciona una categoría para consultar sus valores; los datos faltantes se conservan como no disponibles.`}
      </p>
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
