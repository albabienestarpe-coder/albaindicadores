import { Info } from "lucide-react";
import { analysisIndicatorHelp } from "../../config/indicatorHelp";
import type { Catalog } from "../../types/data";
import {
  indicatorTitles,
  indicatorValue,
  humanize,
  question,
  rate,
  isPositive,
} from "./data";
import { percent } from "../../utils/format";
export function PublishedIndicators({
  catalog,
  site,
}: {
  catalog: Catalog;
  site: string;
}) {
  const rows =
    catalog.indicadores_regionales?.rows.filter((r) => r.ciudad === site) ?? [];
  if (!rows.length) return null;
  return (
    <details className="analysis-indicators">
      <summary>
        Indicadores publicados y bases del estudio{" "}
        <span>{rows.length} indicadores</span>
      </summary>
      <p className="form-description">
        Todos los valores proceden de indicadores_regionales.csv. Las bases de
        las preguntas pueden diferir de los registros generales o del concepto.
        No se reconstruyen conteos a partir de porcentajes redondeados.
      </p>
      <div className="financial-grid">
        {rows.map((row) => {
          const id = String(row.indicador),
            group =
              id === "aceptacion"
                ? "intencion"
                : id === "aceptacion_concepto"
                  ? "aceptacion"
                  : id === "interes"
                    ? "interes"
                    : null;
          const q = group
            ? question(catalog, site, "intencion_consumo", group)
            : null;
          const derived = q
            ? rate(
                q,
                group === "aceptacion"
                  ? (name) => ["4", "5"].includes(name)
                  : isPositive,
              )
            : null;
          return (
            <div key={id}>
              <span>{indicatorTitles[id] ?? humanize(id)}</span>
              <strong>{indicatorValue(row)}</strong>
              <small className="indicator-explanation">
                {analysisIndicatorHelp(id)}
              </small>
              {q && (
                <small>
                  {q.bases.length === 1
                    ? `Base de la pregunta relacionada: ${q.bases[0]}`
                    : "Base no disponible"}
                  {derived === null
                    ? ""
                    : ` · calculado con conteos: ${percent(derived)}`}
                  {group === "aceptacion" ? " · valoraciones 4 y 5" : ""}
                </small>
              )}
            </div>
          );
        })}
      </div>
      <p className="footnote">
        <Info size={14} /> Fuente: {catalog.indicadores_regionales.source}. Los
        porcentajes publicados se conservan como referencia; los gráficos
        calculan conteo / base × 100.
      </p>
    </details>
  );
}
