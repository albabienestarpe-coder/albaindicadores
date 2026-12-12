"use client";
import { useState } from "react";
import type { Cell } from "@/types/data";
import { humanize } from "@/features/analysis/data";
export function displayCell(value: Cell | undefined) {
  return value === null || value === undefined || value === ""
    ? "No disponible"
    : typeof value === "number" && !Number.isFinite(value)
      ? "No calculable"
      : typeof value === "number"
        ? new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(
            value,
          )
        : typeof value === "boolean"
          ? value
            ? "Sí"
            : "No"
          : String(value);
}
export function RecordCards({ rows }: { rows: Record<string, Cell>[] }) {
  const [limit, setLimit] = useState(40);
  return (
    <div className="record-cards">
      {rows.slice(0, limit).map((row, i) => (
        <article className="record-card" key={i}>
          <dl>
            {Object.entries(row).map(([key, value]) => (
              <div key={key}>
                <dt>{humanize(key)}</dt>
                <dd>{displayCell(value)}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
      {rows.length > limit && (
        <button
          className="button button-secondary"
          onClick={() => setLimit((n) => n + 40)}
        >
          Mostrar más detalles ({Math.min(limit, rows.length)} de {rows.length})
        </button>
      )}
    </div>
  );
}
