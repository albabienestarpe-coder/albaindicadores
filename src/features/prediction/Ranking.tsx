"use client";
import { useState } from "react";
import { Info } from "lucide-react";
import type { Catalog } from "@/types/data";
import { simulate, type Inputs } from "@/utils/financial/engine";
import { cities } from "@/services/csv";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars } from "@/components/charts/options";
import { regionalInputs } from "./regionalInputs";
export function Ranking({ catalog, p }: { catalog: Catalog; p: Inputs }) {
  const [sort, setSort] = useState("profit");
  const rows = cities(catalog)
    .flatMap((city) => {
      if (!catalog.parametros_regionales?.rows.some((r) => r.ciudad === city))
        return [];
      const regional = regionalInputs(catalog, city);
      const r = simulate({
        ...p,
        visitors: regional.visitors,
        passers: regional.passers,
        conversion: regional.conversion,
      });
      const last = r.months.at(-1)!;
      return [
        {
          city,
          profit: last.accumulatedProfit,
          roi: r.roi ?? -Infinity,
          investment: r.investment,
          payback: r.payback ?? Infinity,
          margin: r.months[0].revenue
            ? (r.months[0].net / r.months[0].revenue) * 100
            : 0,
        },
      ];
    })
    .sort((a, b) =>
      sort === "payback"
        ? a.payback - b.payback
        : sort === "roi"
          ? b.roi - a.roi
          : b.profit - a.profit,
    );
  return (
    <>
      <div className="comparison-controls">
        <p>
          Comparación con la misma configuración comercial y costos; demanda
          regional del CSV.
        </p>
        <label className="select-field">
          Ordenar por
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="profit">Ganancia neta acumulada</option>
            <option value="roi">ROI contable</option>
            <option value="payback">Recuperación</option>
          </select>
        </label>
      </div>
      <div className="notice">
        <Info size={18} />
        <p>
          Riesgo y probabilidad regional: no disponibles. Faltan distribuciones
          y costos comerciales validados para cada ciudad. No se declara una
          ciudad ganadora con una sola región.
        </p>
      </div>
      <ChartCard
        title="Oportunidades regionales bajo los supuestos"
        subtitle={`${p.months} meses · escenario base`}
        option={bars(
          rows.map((r) => ({
            name: r.city,
            value: Math.round(r.profit),
            count: 0,
          })),
          true,
          "",
        )}
        rows={rows.map((r) => ({
          Ciudad: r.city,
          "Ganancia neta (S/)": Math.round(r.profit),
          "Inversión (S/)": r.investment,
          "ROI (%)": Number.isFinite(r.roi)
            ? Math.round(r.roi * 10) / 10
            : "No calculable",
          "Margen (%)": Math.round(r.margin * 10) / 10,
          "Recuperación (meses)": Number.isFinite(r.payback)
            ? r.payback.toFixed(1)
            : "No alcanzada",
          Probabilidad: "No disponible",
          Riesgo: "Sin estimar",
        }))}
        source="Supuestos regionales del CSV + costos editables comunes"
      />
    </>
  );
}
