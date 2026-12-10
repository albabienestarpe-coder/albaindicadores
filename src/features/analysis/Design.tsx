"use client";
import { useState } from "react";
import Image from "next/image";
import type { Catalog } from "../../types/data";
import { questions, groupTitles, humanize } from "./data";
import { QuestionChart } from "./QuestionChart";
import { percent } from "../../utils/format";
export function Design({ catalog, site }: { catalog: Catalog; site: string }) {
  const all = questions(catalog, site, "preferencias_diseno");
  const [selected, setSelected] = useState("identidad");
  const q = all.find((q) => q.group === selected) ?? all[0];
  const [expanded, setExpanded] = useState<string | null>(null);
  if (!q) return <p>No hay alternativas disponibles para esta sede.</p>;
  const title = groupTitles[q.group] ?? humanize(q.group);
  return (
    <div className="analysis-view">
      <label className="select-field comparison-detail">
        Aspecto del diseño
        <select value={q.group} onChange={(e) => setSelected(e.target.value)}>
          {all.map((q) => (
            <option key={q.group} value={q.group}>
              {groupTitles[q.group] ?? humanize(q.group)}
            </option>
          ))}
        </select>
      </label>
      <div className="design-comparison">
        <QuestionChart catalog={catalog} site={site} q={q} />
        <section className="design-gallery">
          <h2>Alternativas visuales</h2>
          <p>
            Selecciona una imagen para ampliarla. La numeración corresponde a
            las opciones del estudio.
          </p>
          <div className="design-images">
            {q.data.map((d) => {
              const number = d.ambiguous
                ? null
                : d.name.match(/^opci[oó]n\s+(\d+)$/i)?.[1];
              const path = number
                ? "/data/" +
                  ["Diseño e infraestructura", title, `${number}.png`]
                    .map(encodeURIComponent)
                    .join("/")
                : null;
              return (
                <figure key={d.name}>
                  {path ? (
                    <button
                      onClick={() => setExpanded(path)}
                      aria-label={`Ampliar imagen: ${d.name}`}
                    >
                      <Image
                        src={path}
                        alt={`${title}: ${d.name}`}
                        width={480}
                        height={360}
                        unoptimized
                        onError={(e) => {
                          e.currentTarget.hidden = true;
                        }}
                      />
                    </button>
                  ) : (
                    <div className="design-no-image">
                      Opción ambigua · sin imagen asignada
                    </div>
                  )}
                  <figcaption>
                    <strong>{d.name}</strong>
                    <span>
                      {d.count} respuestas · {percent(d.value)}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      </div>
      {expanded && (
        <div
          className="design-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Imagen ampliada"
          onClick={() => setExpanded(null)}
        >
          <button autoFocus onClick={() => setExpanded(null)}>
            Cerrar imagen
          </button>
          <Image
            src={expanded}
            alt="Alternativa de diseño ampliada"
            width={1400}
            height={1000}
            unoptimized
          />
        </div>
      )}
    </div>
  );
}
