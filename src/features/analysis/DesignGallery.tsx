"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  groupTitles,
  humanize,
  type Question,
  type AnalysisCategory,
} from "./data";
import {
  designAssetUrl,
  loadDesignAssets,
  type DesignAsset,
} from "./designAssets";
import { percent } from "@/utils/format";
export function DesignGallery({
  q,
  site,
  executive = false,
}: {
  q: Question;
  site: string;
  executive?: boolean;
}) {
  const title = groupTitles[q.group] ?? humanize(q.group);
  const [assets, setAssets] = useState<DesignAsset[] | null>(null),
    [error, setError] = useState(false),
    [attempt, setAttempt] = useState(0);
  const [expanded, setExpanded] = useState<{
      url: string;
      name: string;
    } | null>(null),
    dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    let active = true;
    loadDesignAssets()
      .then((data) => {
        if (active) {
          setAssets(data[q.group] ?? []);
          setError(false);
        }
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [q.group, attempt]);
  useEffect(() => {
    if (expanded) dialog.current?.showModal();
    else dialog.current?.close();
  }, [expanded]);
  const fallback = q.data.flatMap((d) => {
    const n = d.ambiguous ? null : d.name.match(/^opci[oó]n\s+(\d+)$/i)?.[1];
    return n
      ? [
          {
            number: Number(n),
            name: d.name,
            url: designAssetUrl(q.group, `${n}.png`),
          },
        ]
      : [];
  });
  const matched = new Set<string>();
  const choices: {
    name: string;
    url: string | null;
    row?: AnalysisCategory;
  }[] = (assets ?? fallback).map((asset) => {
    const row = q.data.find(
      (d) =>
        !d.ambiguous &&
        Number(d.name.match(/^opci[oó]n\s+(\d+)$/i)?.[1] ?? NaN) ===
          asset.number,
    );
    if (row) matched.add(row.name);
    return { name: asset.name, url: asset.url, row };
  });
  for (const row of q.data)
    if (!matched.has(row.name))
      choices.push({ name: row.name, url: null, row });
  const max = q.data.length ? Math.max(...q.data.map((d) => d.count)) : 0,
    leaders = q.data.filter((d) => d.count === max && max > 0);
  return (
    <section
      className={`design-gallery ${executive ? "branding-gallery" : ""}`}
      aria-label={`Opciones visuales: ${title}`}
    >
      <h2>
        {executive
          ? "Opciones e imágenes de esta pregunta"
          : "Alternativas visuales"}
      </h2>
      <p>
        Cada imagen corresponde a su número de opción en {title.toLowerCase()}.
        Los votos y porcentajes corresponden a {site}. Selecciona una imagen
        para ampliarla.
      </p>
      {error && (
        <p role="status">
          No se pudo actualizar el catálogo de imágenes.{" "}
          <button type="button" onClick={() => setAttempt((v) => v + 1)}>
            Reintentar imágenes
          </button>
        </p>
      )}
      <div className="design-images">
        {choices.map(({ name, url, row }) => (
          <figure
            className={
              row && row.count === max && max > 0 ? "design-leading" : ""
            }
            key={name}
            data-option={name}
          >
            {url ? (
              <DesignThumbnail
                url={url}
                title={`${title}: ${name}`}
                onExpand={() => setExpanded({ url, name })}
              />
            ) : (
              <div className="design-no-image">
                {row?.ambiguous
                  ? "Respuesta ambigua: no se puede identificar una imagen."
                  : "Sin imagen vinculada a esta opción."}
              </div>
            )}
            <figcaption>
              <strong>{name}</strong>
              {row && row.count === max && max > 0 && (
                <span className="design-winner">
                  {row.ambiguous
                    ? "Respuesta más frecuente · sin identificar"
                    : leaders.length > 1
                      ? "Empate en primer lugar"
                      : "Más elegida"}
                </span>
              )}
              {row ? (
                <>
                  <span className="design-votes">
                    {row.count} respuestas · {percent(row.value)}
                  </span>
                  <span>Base de esta pregunta: {row.base} respuestas</span>
                  {row.ambiguous && (
                    <span>No se asigna a ninguna propuesta numerada.</span>
                  )}
                </>
              ) : (
                <>
                  <span className="design-votes">
                    Sin dato publicado para esta sede
                  </span>
                  <span>
                    La imagen existe, pero el CSV no publica un conteo para esta
                    opción. No se interpreta como cero votos.
                  </span>
                </>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
      <dialog
        className="design-image-dialog"
        ref={dialog}
        aria-label={`Imagen ampliada: ${title}`}
        onClose={() => setExpanded(null)}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <button
          className="button button-secondary"
          type="button"
          onClick={() => dialog.current?.close()}
        >
          Cerrar imagen
        </button>
        {expanded && (
          <>
            <h2>
              {title} · {expanded.name}
            </h2>
            <Image
              src={expanded.url}
              alt={`${title}: ${expanded.name}`}
              width={1400}
              height={1000}
              unoptimized
            />
            <p>
              {site} · {expanded.name}
            </p>
          </>
        )}
      </dialog>
    </section>
  );
}
function DesignThumbnail({
  url,
  title,
  onExpand,
}: {
  url: string;
  title: string;
  onExpand: () => void;
}) {
  const [failed, setFailed] = useState(false);
  if (failed)
    return (
      <div className="design-no-image">Imagen no disponible para {title}.</div>
    );
  return (
    <button
      type="button"
      onClick={onExpand}
      aria-label={`Ampliar imagen: ${title}`}
    >
      <Image
        src={url}
        alt={title}
        width={640}
        height={450}
        unoptimized
        onError={() => setFailed(true)}
      />
    </button>
  );
}
