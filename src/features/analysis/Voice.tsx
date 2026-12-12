"use client";
import { VoiceCategoryChart } from "./VoiceCategoryChart";
import { analysisIndicatorHelp } from "../../config/indicatorHelp";
import { useEffect, useState, useRef } from "react";
import { ChartCard } from "../../components/charts/ChartCard";
import { bars } from "../../components/charts/options";
import { MessageCircle, Search, X } from "lucide-react";
import type { Catalog, Row } from "../../types/data";
import { percent, integer } from "../../utils/format";
import {
  questions,
  groupTitles,
  humanize,
  baseLabel,
  type AnalysisCategory,
} from "./data";
import { Empty } from "../../components/common/Empty";
import { loadVoiceDetails, voiceResponses, voiceSource } from "./voiceData";

function CategoryDetail({
  category,
  site,
  group,
}: {
  category: AnalysisCategory;
  site: string;
  group: string;
}) {
  const [rows, setRows] = useState<Row[] | null>(null),
    [error, setError] = useState(""),
    [search, setSearch] = useState(""),
    [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    loadVoiceDetails()
      .then((rows) => {
        if (active) setRows(rows);
      })
      .catch((e) => {
        if (active)
          setError(
            e instanceof Error ? e.message : "No pudimos leer el detalle.",
          );
      });
    return () => {
      active = false;
    };
  }, [attempt]);
  const all = rows ? voiceResponses(rows, site, group, category.name) : [];
  const visible = rows
    ? voiceResponses(rows, site, group, category.name, search)
    : [];
  return (
    <div className="voice-detail">
      <p>
        Porcentaje dentro de la categoría = menciones / base de la categoría ×
        100. La búsqueda no cambia esa base.
      </p>
      <label className="voice-search">
        <Search size={17} />
        <span className="sr-only">Buscar respuestas en {category.name}</span>
        <input
          type="search"
          placeholder="Buscar una respuesta…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      {error ? (
        <div role="alert">
          <p>{error}</p>
          <button
            className="button button-secondary"
            onClick={() => {
              setError("");
              setAttempt((a) => a + 1);
            }}
          >
            Reintentar detalle
          </button>
        </div>
      ) : !rows ? (
        <p role="status">Cargando respuestas…</p>
      ) : !all.length ? (
        <p>
          No hay respuestas específicas publicadas para esta categoría y sede.
        </p>
      ) : (
        <>
          <span className="voice-result-count" role="status">
            {visible.length} de {all.length} respuestas específicas
          </span>
          <ChartCard
            title={`Respuestas de ${category.name}`}
            subtitle={`Base de categoría: ${category.count} · ${site}`}
            option={bars(
              visible.map((r) => ({
                name: r.text,
                value: r.percentage,
                count: r.count,
              })),
              true,
            )}
            rows={visible.map((r) => ({
              Respuesta: r.text,
              Menciones: r.count,
              Base: r.base,
              Porcentaje: r.percentage,
            }))}
            source="voz_consumidor_detalle.csv"
            explanation="Porcentaje = menciones de la respuesta / base de la categoría × 100. No equivale al porcentaje de toda la encuesta. La búsqueda conserva la base original."
            insight={
              all[0]
                ? `La respuesta más frecuente es «${all[0].text}»: ${all[0].count} menciones (${percent(all[0].percentage)} de la categoría).`
                : "Sin respuestas disponibles."
            }
            size={visible.length > 6 ? "large" : "regular"}
          />
          <div className="voice-responses">
            {visible.map((r, i) => (
              <article key={`${r.text}-${i}`} className="voice-response">
                <p>{r.text}</p>
                <div>
                  <strong>
                    {integer(r.count)} {r.count === 1 ? "mención" : "menciones"}
                  </strong>
                  <span>{percent(r.percentage)}</span>
                  <small>Base de categoría: {integer(r.base)}</small>
                </div>
              </article>
            ))}
          </div>
          {!visible.length && (
            <p>No hay respuestas que coincidan con tu búsqueda.</p>
          )}
        </>
      )}
    </div>
  );
}
export function Voice({ catalog, site }: { catalog: Catalog; site: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const detailDialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (selected) detailDialog.current?.showModal();
  }, [selected]);
  const groups = questions(catalog, site, "voz_consumidor");
  return (
    <div className="analysis-view">
      <div className="insight-banner">
        <span className="insight-symbol">
          <MessageCircle size={22} />
        </span>
        <div>
          <span className="eyebrow">Voz del consumidor</span>
          <h2>Categorización exploratoria.</h2>
          <p>
            Una respuesta válida puede pertenecer a varias categorías: sus
            porcentajes pueden sumar más de 100 %. Selecciona una categoría para
            explorar las respuestas que contiene.
          </p>
        </div>
      </div>
      {!groups.length ? (
        <Empty
          title="Sin respuestas publicadas"
          text="No hay categorías cualitativas para esta sede."
        />
      ) : (
        <div className="voice-groups">
          {groups.map((q) => (
            <section className="voice-group" key={q.group}>
              <header>
                <h2>{groupTitles[q.group] ?? humanize(q.group)}</h2>
                <p>
                  {baseLabel(q)} · {site}
                </p>
              </header>
              <VoiceCategoryChart
                explanation={analysisIndicatorHelp(q.group)}
                data={q.data}
                selected={
                  q.data.find(
                    (c) => selected === JSON.stringify([site, q.group, c.name]),
                  )?.name ?? ""
                }
                onSelect={(category) =>
                  setSelected(JSON.stringify([site, q.group, category.name]))
                }
              />
              {q.data
                .filter(
                  (category) =>
                    selected === JSON.stringify([site, q.group, category.name]),
                )
                .map((category) => (
                  <dialog
                    ref={detailDialog}
                    className="voice-selected-detail voice-dialog"
                    key={selected}
                    aria-label={`Respuestas: ${category.name}`}
                    onCancel={() => setSelected(null)}
                  >
                    <div className="panel-heading">
                      <div>
                        <h3>{category.name}</h3>
                        <p>
                          {integer(category.count)} menciones ·{" "}
                          {percent(category.value)} de respuestas válidas
                        </p>
                      </div>
                      <button
                        className="button button-plain"
                        aria-label="Cerrar detalle"
                        onClick={() => setSelected(null)}
                      >
                        <X size={18} />
                        Volver al gráfico general
                      </button>
                    </div>
                    <CategoryDetail
                      key={selected}
                      site={site}
                      group={q.group}
                      category={category}
                    />
                  </dialog>
                ))}
              <p className="chart-source">
                Fuente: {voiceSource(catalog)} · Porcentaje general = conteo /
                respuestas válidas × 100.
              </p>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
