"use client";
import { useMemo } from "react";
import { Info } from "lucide-react";
import { simulate, type Inputs } from "@/utils/financial/engine";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars } from "@/components/charts/options";
export function Optimization({
  p,
  referencePrice,
}: {
  p: Inputs;
  referencePrice: number;
}) {
  const options = useMemo(
    () =>
      [10, 15, 20]
        .flatMap((price) =>
          [10, 15, 20].flatMap((duration) =>
            [2, 3, 4, 5].flatMap((chairs) => {
              let result: ReturnType<typeof simulate>;
              try {
                result = simulate(
                  { ...p, price, duration, chairs },
                  1,
                  referencePrice,
                );
              } catch {
                return [];
              }
              return [
                {
                  price,
                  duration,
                  chairs,
                  result,
                  profit: result.months.at(-1)!.accumulatedProfit,
                },
              ];
            }),
          ),
        )
        .sort((a, b) => b.profit - a.profit)
        .slice(0, 6),
    [p, referencePrice],
  );
  return (
    <>
      <div className="notice">
        <Info size={18} />
        <p>
          Exploración de precios S/ 10, 15 y 20; sesiones de 10, 15 y 20
          minutos; y 2 a 5 sillones.{" "}
          {p.elasticity === 0
            ? "Sin sensibilidad al precio, la demanda se mantiene constante. Esto favorece mecánicamente los precios altos; no prueba que sean mejores en el mercado."
            : "La demanda responde a la elasticidad que has asumido."}{" "}
          Solo se compara el escenario base. Se excluyen combinaciones cuyo
          financiamiento supera la inversión.
        </p>
      </div>
      <ChartCard
        title="Configuraciones con mayor utilidad acumulada"
        subtitle={`Exploración determinista · ${p.months} meses`}
        option={bars(
          options.map((o) => ({
            name: `S/ ${o.price} · ${o.duration} min · ${o.chairs} sill.`,
            value: Math.round(o.profit),
            count: 0,
          })),
          true,
          "",
        )}
        rows={options.map((o) => ({
          "Precio (S/)": o.price,
          "Duración (min)": o.duration,
          Sillones: o.chairs,
          "Utilidad acumulada (S/)": Math.round(o.profit),
          "Inversión (S/)": o.result.investment,
          "Recuperación (meses)": o.result.payback ?? "No alcanzada",
        }))}
        source="Motor financiero · combinaciones exploradas"
      />
    </>
  );
}
