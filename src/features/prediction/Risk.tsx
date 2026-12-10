"use client";
import { useState } from "react";
import {
  Info,
  TrendingUp,
  Wallet,
  Target,
  Banknote,
  ShieldCheck,
} from "lucide-react";
import type { Inputs } from "@/utils/financial/engine";
import { runRisk, type RiskAssumptions } from "@/utils/prediction/risk";
import { money, percent } from "@/utils/format";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars } from "@/components/charts/options";
import { Metric } from "@/components/cards/Metric";
import { Empty } from "@/components/common/Empty";
export function Risk({
  p,
  referencePrice,
}: {
  p: Inputs;
  referencePrice: number;
}) {
  const [enabled, setEnabled] = useState(false);
  const [a, setA] = useState<RiskAssumptions>({
    minimumConversion: 1,
    mostLikelyConversion: 3,
    maximumConversion: 5,
    trials: 1000,
    target: 20000,
  });
  const [result, setResult] = useState<ReturnType<typeof runRisk> | null>(null),
    [error, setError] = useState("");
  return (
    <>
      <Empty
        title="Las probabilidades necesitan supuestos explícitos"
        text="No hay distribuciones validadas con ventas reales. Puedes explorar una simulación triangular de conversión y ver la incertidumbre que tú defines."
      />
      <label className="risk-consent">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => {
            setEnabled(e.target.checked);
            setResult(null);
          }}
        />
        Usar una distribución de conversión definida por mí; comprendo que no
        está validada con ventas reales.
      </label>
      {enabled && (
        <section className="parameter-panel">
          <h2>Distribución triangular de conversión</h2>
          <div className="form-grid">
            {(
              [
                ["minimumConversion", "Mínimo (%)"],
                ["mostLikelyConversion", "Más probable (%)"],
                ["maximumConversion", "Máximo (%)"],
                ["trials", "Iteraciones"],
                ["target", "Meta de utilidad acumulada (S/)"],
              ] as const
            ).map(([key, label]) => (
              <label className="number-field" key={key}>
                <span>{label}</span>
                <input
                  type="number"
                  value={a[key]}
                  onChange={(e) => {
                    setA({ ...a, [key]: e.target.valueAsNumber });
                    setResult(null);
                  }}
                />
              </label>
            ))}
          </div>
          <button
            className="button button-primary"
            onClick={() => {
              try {
                setResult(runRisk(p, a, Math.random, referencePrice));
                setError("");
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            <ShieldCheck size={16} />
            Simular riesgo
          </button>
          {error && <p role="alert">{error}</p>}
        </section>
      )}
      {result && (
        <>
          <div className="notice">
            <Info size={18} />
            <p>
              Probabilidades simuladas bajo tus supuestos, sin validación
              comercial. Se usa el escenario base. Solo varía la conversión; los
              demás parámetros permanecen constantes. Una nueva ejecución
              produce variaciones.
            </p>
          </div>
          <div className="metrics">
            <Metric
              label="Obtener utilidad"
              value={percent(result.profit)}
              detail="Utilidad acumulada mayor a cero"
              icon={TrendingUp}
            />
            <Metric
              label="Recuperar inversión"
              value={percent(result.recovery)}
              detail="Flujo acumulado al cierre ≥ 0"
              icon={Wallet}
              color="mint"
            />
            <Metric
              label="Alcanzar tu meta"
              value={percent(result.target)}
              detail={`Meta: ${money(a.target)}`}
              icon={Target}
              color="pink"
            />
            <Metric
              label="Riesgo de pérdidas"
              value={percent(result.loss)}
              detail="Utilidad acumulada menor a cero"
              icon={Banknote}
              color="yellow"
            />
          </div>
          <ChartCard
            title="Rango simulado de ganancia neta"
            subtitle={`Percentiles · ${a.trials} iteraciones · ${p.months} meses`}
            option={bars(
              [
                {
                  name: "Percentil 10",
                  value: Math.round(result.p10),
                  count: 0,
                },
                {
                  name: "Percentil 50 (mediana)",
                  value: Math.round(result.p50),
                  count: 0,
                },
                {
                  name: "Percentil 90",
                  value: Math.round(result.p90),
                  count: 0,
                },
              ],
              true,
              "",
            )}
            rows={[
              { Percentil: "P10", "Utilidad (S/)": Math.round(result.p10) },
              { Percentil: "P50", "Utilidad (S/)": Math.round(result.p50) },
              { Percentil: "P90", "Utilidad (S/)": Math.round(result.p90) },
            ]}
            source="Monte Carlo · distribución triangular definida por el usuario"
          />
        </>
      )}
    </>
  );
}
