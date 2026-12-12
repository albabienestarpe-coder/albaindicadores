import type { Catalog } from "@/types/data";
import type { IndicatorExplanation } from "@/components/common/IndicatorInfo";
import {
  baseLabel,
  preferred,
  question,
  questions,
  groupTitles,
} from "@/features/analysis/data";
import { isHighConceptRating } from "@/features/analysis/studySummary";
import { analysisIndicatorHelp } from "@/config/indicatorHelp";
import { percent } from "@/utils/format";

export function brandingExplanations(c: Catalog, site: string) {
  const concept = question(c, site, "intencion_consumo", "aceptacion"),
    identity = question(c, site, "preferencias_diseno", "identidad");
  const count = concept.data
    .filter((d) => isHighConceptRating(d.name))
    .reduce((sum, d) => sum + d.count, 0);
  const high: IndicatorExplanation = {
    meaning:
      "Indica qué porcentaje de respuestas eligió la nota 4 o 5 al valorar el concepto de la propuesta de marca.",
    formula:
      concept.bases.length === 1
        ? `(${
            concept.data
              .filter((d) => isHighConceptRating(d.name))
              .map((d) => `${d.count} respuestas con nota ${d.name}`)
              .join(" + ") || "0 respuestas con nota 4 o 5"
          }) / ${concept.bases[0]} respuestas de concepto ×100.`
        : "(Respuestas con nota 4 + respuestas con nota 5) / base propia de concepto ×100. No hay una base única disponible para calcularlo.",
    current:
      concept.data.length && concept.bases.length === 1
        ? `${site}: ${count} de ${concept.bases[0]} respuestas eligieron 4 o 5. Las demás notas siguen incluidas en el denominador.`
        : "Sin respuestas suficientes para calcular el porcentaje.",
    limitations:
      "El CSV registra notas, pero no el significado de los extremos. Hasta validar el cuestionario, este porcentaje no debe llamarse aceptación favorable ni intención de compra.",
    use: "Comparar la proporción de notas 4–5 del concepto entre sedes, usando la base de cada pregunta.",
  };
  const identityInfo: IndicatorExplanation = {
    meaning:
      "Es la alternativa de identidad visual con más respuestas entre las propuestas mostradas en la encuesta.",
    formula:
      "Se compara el conteo de cada alternativa y se muestran todas las que empatan en el máximo. El porcentaje de cada una es su conteo / su base ×100.",
    current: identity.data.length
      ? `${site}: ${preferred(identity) ?? "sin una alternativa con respuestas"}. ${identity.data
          .filter(
            (d) =>
              d.count > 0 &&
              d.count === Math.max(...identity.data.map((v) => v.count)),
          )
          .map(
            (d) =>
              `${d.name}: ${d.count} de ${d.base} respuestas (${percent(d.value)})`,
          )
          .join("; ")}.`
      : "Sin respuestas publicadas para identidad.",
    limitations:
      "Los códigos de opción identifican propuestas visuales, no marcas distintas ni notas de calidad. Se conservan empates y respuestas ambiguas. Ser la más elegida no significa tener mayoría absoluta ni medir aceptación general.",
    use: "Identificar qué propuesta de identidad merece profundizarse con el material visual del estudio.",
  };
  const comprehension: IndicatorExplanation = {
    meaning:
      "Comprensión sería entender qué ofrece la marca; asociación sería identificar qué ideas o sensaciones relaciona el público con ella.",
    formula:
      "No se calcula: no se identificó una pregunta directa de comprensión o asociación en los CSV actuales.",
    current:
      "No disponible significa que falta la medición; no significa 0 % ni que el público no comprenda la marca.",
    limitations:
      "No se deduce de una nota de concepto, de un logotipo preferido ni del interés en el servicio. Requiere revisar el cuestionario original o disponer de respuestas a una pregunta específica.",
    use: "Reconocer qué evidencia falta antes de afirmar que la marca se entiende o genera asociaciones concretas.",
  };
  return { high, identity: identityInfo, comprehension };
}

export function BrandingGuide({
  catalog: c,
  site,
}: {
  catalog: Catalog;
  site: string;
}) {
  const info = brandingExplanations(c, site);
  const concept = question(c, site, "intencion_consumo", "aceptacion"),
    diff = question(c, site, "intencion_consumo", "diferenciacion");
  const distribution = (id: string, group: string) => {
    const q = question(c, site, id, group);
    return q.data.length
      ? q.data
          .map(
            (d) => `${d.name}: ${d.count} de ${d.base} (${percent(d.value)})`,
          )
          .join("; ") + "."
      : "Sin respuestas publicadas.";
  };
  const entries = [
    {
      title: "Notas 4–5 del concepto",
      text: info.high.meaning,
      formula: info.high.formula,
      source: "intencion_consumo.csv · grupo aceptacion",
      current: info.high.current,
      limit: info.high.limitations,
    },
    {
      title: "Identidad preferida",
      text: info.identity.meaning,
      formula: info.identity.formula,
      source: "preferencias_diseno.csv · grupo identidad",
      current: info.identity.current,
      limit: info.identity.limitations,
    },
    {
      title: "Comprensión y asociación",
      text: info.comprehension.meaning,
      formula: info.comprehension.formula,
      source: "No hay una pregunta directa identificada",
      current: info.comprehension.current,
      limit: info.comprehension.limitations,
    },
    {
      title: "Valoración del concepto",
      text: analysisIndicatorHelp("valoracion_concepto"),
      formula:
        "Porcentaje de cada nota = conteo de esa nota / base propia de concepto ×100.",
      source: `intencion_consumo.csv · grupo aceptacion · ${baseLabel(concept)}`,
      current: distribution("intencion_consumo", "aceptacion"),
      limit:
        "Es la distribución completa de la misma pregunta que origina Notas 4–5; no es otro indicador de aceptación ni un promedio.",
    },
    {
      title: "Diferenciación percibida",
      text: analysisIndicatorHelp("diferenciacion"),
      formula:
        "Porcentaje de cada nota = conteo de esa nota / base propia de diferenciación ×100.",
      source: `intencion_consumo.csv · grupo diferenciacion · ${baseLabel(diff)}`,
      current: distribution("intencion_consumo", "diferenciacion"),
      limit:
        "La base puede diferir de la de concepto. La interpretación exacta de la escala depende del cuestionario.",
    },
    {
      title: "Concepto entre sedes",
      text: "Compara el porcentaje de notas 4–5 de las seis sedes del informe.",
      formula:
        "Para cada sede se repite el cálculo de Notas 4–5 usando su propia base; no se promedian las seis sedes ni se mezclan respuestas.",
      source: "intencion_consumo.csv · grupo aceptacion · una base por sede",
      current:
        "La barra más larga señala la mayor proporción observada de notas 4–5.",
      limit:
        "No es un ranking de rentabilidad ni prueba que las diferencias sean estadísticamente significativas.",
    },
    ...questions(c, site, "preferencias_diseno").map((q) => ({
      title: groupTitles[q.group] ?? q.group,
      text: analysisIndicatorHelp(q.group),
      formula:
        "Porcentaje de cada opción = conteo / base de esa pregunta ×100.",
      source: `preferencias_diseno.csv · grupo ${q.group} · ${baseLabel(q)}`,
      current: distribution("preferencias_diseno", q.group),
      limit:
        "Las categorías ambiguas no se asignan a una propuesta numerada ni se eliminan de la base. Cada pregunta conserva su propio denominador.",
    })),
    {
      title: "Lectura de marca",
      text: "Resume cuál o cuáles alternativas tienen más respuestas en el aspecto de diseño seleccionado.",
      formula:
        "Reutiliza el máximo de conteos de la pregunta seleccionada; no crea un puntaje nuevo de marca.",
      source: "preferencias_diseno.csv · aspecto elegido en el selector",
      current:
        "Cambia al seleccionar otro aspecto o sede. Los empates se muestran juntos.",
      limit:
        "Resume preferencias declaradas; no mide éxito de marca, ventas o rentabilidad.",
    },
  ];
  return (
    <details className="chart-card commercial-card branding-guide">
      <summary>
        Cómo se obtiene y qué significa cada indicador de branding
      </summary>
      <p>
        La base es el número de respuestas de una pregunta en una sede. Puede
        variar entre preguntas. «Opción» identifica una propuesta visual; «nota»
        identifica una valoración numérica.
      </p>
      <div className="report-sites">
        {entries.map((e) => (
          <article className="branding-definition" key={e.title}>
            <h3>{e.title}</h3>
            <p>{e.text}</p>
            <p>
              <strong>Cómo se obtiene:</strong> {e.formula}
            </p>
            <p>
              <strong>Fuente:</strong> {e.source}
            </p>
            <p>
              <strong>Lectura actual:</strong> {e.current}
            </p>
            <p>
              <strong>Qué tener en cuenta:</strong> {e.limit}
            </p>
          </article>
        ))}
      </div>
    </details>
  );
}
