"use client";
import { useState } from "react";
import type { Catalog } from "@/types/data";
import { DesignGallery } from "@/features/analysis/DesignGallery";
import { QuestionChart } from "@/features/analysis/QuestionChart";
import { analysisIndicatorHelp } from "@/config/indicatorHelp";
import {
  questions,
  groupTitles,
  baseLabel,
  preferred,
} from "@/features/analysis/data";
import { percent } from "@/utils/format";
export function BrandingQuestions({
  catalog,
  site,
}: {
  catalog: Catalog;
  site: string;
}) {
  const all = questions(catalog, site, "preferencias_diseno"),
    [selected, setSelected] = useState("identidad");
  return (
    <section
      className="branding-questions"
      aria-label="Evaluación visual pregunta por pregunta"
    >
      <div className="section-intro">
        <span className="eyebrow">PREGUNTA POR PREGUNTA</span>
        <h2>Qué propuesta eligieron y cómo se ve</h2>
        <p>
          Abre un aspecto para comparar las imágenes, sus respuestas y su base.
          Los títulos describen las variables disponibles; no sustituyen el
          texto original del cuestionario.
        </p>
        <label className="select-field">
          Aspecto de identidad y diseño
          <select
            value={selected}
            onChange={(e) => setSelected(e.target.value)}
          >
            <option value="">Selecciona una pregunta</option>
            {all.map((q) => (
              <option key={q.group} value={q.group}>
                {groupTitles[q.group] ?? q.group}
              </option>
            ))}
          </select>
        </label>
      </div>
      {all.map((q, index) => {
        const leader = preferred(q),
          max = q.data.length ? Math.max(...q.data.map((d) => d.count)) : 0;
        const top = q.data.filter((d) => d.count === max && max > 0);
        const uncertain = q.data.filter((d) => d.ambiguous);
        return (
          <details
            key={`${site}|${q.group}`}
            className="chart-card commercial-card branding-question"
            data-question={q.group}
            open={selected === q.group}
          >
            <summary
              onClick={(e) => {
                e.preventDefault();
                setSelected(selected === q.group ? "" : q.group);
              }}
            >
              <span className="branding-question-number">{index + 1}</span>
              <span>
                <h2>{groupTitles[q.group] ?? q.group}</h2>
                <span className="branding-question-summary">
                  {leader
                    ? `Más respuestas: ${leader}`
                    : "Sin respuestas publicadas"}{" "}
                  · {baseLabel(q)}
                </span>
              </span>
            </summary>
            <div className="branding-question-body">
              <p className="indicator-explanation">
                {analysisIndicatorHelp(q.group)}
              </p>
              {selected === q.group && (
                <DesignGallery
                  key={`${site}|${q.group}`}
                  q={q}
                  site={site}
                  executive
                />
              )}
              <div className="branding-question-result">
                <h3>
                  {top.length > 1
                    ? "Hay un empate: no existe una única opción ganadora"
                    : top[0]?.ambiguous
                      ? "La respuesta más frecuente no identifica una imagen"
                      : "La alternativa más elegida en esta pregunta"}
                </h3>
                <p>
                  {top
                    .map(
                      (d) =>
                        `${d.name}: ${d.count} respuestas (${percent(d.value)} de su base de ${d.base})`,
                    )
                    .join(". ") ||
                    "No hay una opción con respuestas para comparar."}
                  .
                </p>
                <p>
                  Lectura para decidir:{" "}
                  {top.some((d) => d.ambiguous)
                    ? "aclare qué propuesta corresponde a las respuestas ambiguas antes de seleccionar una imagen."
                    : top.length > 1
                      ? "compare las propuestas empatadas y valide sus diferencias con el público; no se elige una arbitrariamente."
                      : "use esta preferencia para priorizar una propuesta y contrastarla con los costos, el espacio y una validación con el público."}{" "}
                  No constituye una decisión definitiva de inversión.
                </p>
                {uncertain.length > 0 && (
                  <p>
                    Hay {uncertain.reduce((n, d) => n + d.count, 0)} respuestas
                    con una opción ambigua; permanecen en la base y no se
                    asignan a ninguna imagen.
                  </p>
                )}
              </div>
              <details className="branding-question-chart">
                <summary>
                  Ver distribución de respuestas de esta pregunta
                </summary>
                {selected === q.group && (
                  <QuestionChart catalog={catalog} site={site} q={q} />
                )}
              </details>
              <p className="footnote">
                Fuente: preferencias_diseno.csv · grupo {q.group} · sede {site}.
                Imágenes: material visual del estudio, {groupTitles[q.group]}.
              </p>
            </div>
          </details>
        );
      })}
    </section>
  );
}
