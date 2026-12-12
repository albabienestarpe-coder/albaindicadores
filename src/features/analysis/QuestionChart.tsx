import { ChartCard } from "../../components/charts/ChartCard";
import { analysisIndicatorHelp } from "../../config/indicatorHelp";
import type { Catalog } from "../../types/data";
import { Empty } from "../../components/common/Empty";
import { questionBars, intentionDonut } from "./chartOptions";
import {
  baseLabel,
  groupTitles,
  humanize,
  tableRows,
  type Question,
} from "./data";
export function QuestionChart({
  catalog,
  site,
  q,
  title,
  donut = false,
}: {
  catalog: Catalog;
  site: string;
  q: Question;
  title?: string;
  donut?: boolean;
}) {
  const heading =
    title ?? groupTitles[q.group] ?? humanize(q.group || q.dataset);
  if (!q.data.length)
    return (
      <Empty
        title={heading}
        text="No hay respuestas publicadas para esta pregunta y sede."
      />
    );
  const ambiguous = q.data.filter((d) => d.ambiguous);
  const leader = [...q.data].sort((a, b) => b.count - a.count)[0];
  const insights = [
    `${leader.name} registra ${leader.count} respuestas (${leader.value.toLocaleString("es-PE", { maximumFractionDigits: 2 })} % de su base de ${leader.base}).`,
    q.multiple
      ? "Selección múltiple: los porcentajes pueden sumar más de 100 %. Cada alternativa usa la base de su pregunta."
      : "Porcentaje = conteo / base de la pregunta × 100.",
    ambiguous.length
      ? `${ambiguous.map((d) => `«${d.name}» (${d.count} respuestas)`).join("; ")}: se conserva como opción ambigua, sin asignarla a un diseño numerado.`
      : "",
    q.dataset === "intencion_consumo" && q.group === "aceptacion"
      ? "Se conserva la escala numérica del estudio. No se asignan significados a sus extremos sin el cuestionario original."
      : "",
  ];
  return (
    <ChartCard
      title={heading}
      explanation={analysisIndicatorHelp(
        q.dataset === "intencion_consumo" && q.group === "aceptacion"
          ? "valoracion_concepto"
          : q.group,
      )}
      subtitle={`${baseLabel(q)} · ${site}`}
      option={
        donut &&
        !q.multiple &&
        q.bases.length === 1 &&
        q.data.reduce((sum, d) => sum + d.count, 0) === q.bases[0]
          ? intentionDonut(q)
          : questionBars(q)
      }
      rows={tableRows(q.data)}
      source={catalog[q.dataset]?.source}
      insight={insights.filter(Boolean).join(" ")}
      tag={
        ambiguous.length
          ? "Opciones ambiguas"
          : q.multiple
            ? "Múltiple"
            : undefined
      }
      size={
        q.data.length > 10 ? "large" : q.data.length > 6 ? "tall" : "regular"
      }
    />
  );
}
