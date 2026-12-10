"use client";
import { indicatorHelp } from "../../config/indicatorHelp";
import { useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  Armchair,
  Gauge,
  SlidersHorizontal,
  RotateCcw,
  Info,
  Download,
  Sparkles,
  Target,
} from "lucide-react";
import Papa from "papaparse";
import type { Catalog } from "@/types/data";
import { simulate, type Inputs } from "@/utils/financial/engine";
import { money, integer, percent, download } from "@/utils/format";
import { numberCell } from "@/services/csv";
import { Metric } from "@/components/cards/Metric";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars, lines } from "@/components/charts/options";

import { groups } from "./parameters";
import { regionalInputs } from "./regionalInputs";
import { Risk } from "./Risk";
import { Optimization } from "./Optimization";
import { Ranking } from "./Ranking";
import { useWorkspace } from "@/components/layout/WorkspaceProvider";

const multipliers = {
  pesimista: 0.65,
  base: 1,
  optimista: 1.35,
  personalizado: 1,
};
type Scenario = keyof typeof multipliers;
export function Prediction({
  catalog,
  city,
  section,
}: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const initial = useMemo(() => regionalInputs(catalog, city), [catalog, city]);
  const workspace = useWorkspace();
  const p = workspace.inputs[city] ?? initial;
  const setP = (value: Inputs | ((current: Inputs) => Inputs)) =>
    workspace.setInputs((current) => ({
      ...current,
      [city]:
        typeof value === "function" ? value(current[city] ?? initial) : value,
    }));
  const [scenario, setScenario] = useState<Scenario>("base");
  const [custom, setCustom] = useState(100);
  const [showParams, setShowParams] = useState(false);
  const result = useMemo(() => {
    try {
      return {
        value: simulate(
          p,
          scenario === "personalizado" ? custom / 100 : multipliers[scenario],
          initial.price,
        ),
        error: "",
      };
    } catch (e) {
      return {
        value: null,
        error: e instanceof Error ? e.message : "Revisa los parámetros.",
      };
    }
  }, [p, scenario, custom, initial.price]);
  const compare = useMemo(() => {
    try {
      return Object.entries(multipliers)
        .filter(([name]) => name !== "personalizado")
        .map(([name, mult]) => ({
          name: name[0].toUpperCase() + name.slice(1),
          result: simulate(p, mult, initial.price),
        }));
    } catch {
      return [];
    }
  }, [p, initial.price]);
  const update = (key: keyof Inputs, value: number) => {
    setP((current) => ({ ...current, [key]: value }));
  };
  const r = result.value,
    first = r?.months[0],
    last = r?.months.at(-1);
  const centerRows =
    catalog.parametros_regionales?.rows.filter((row) => row.ciudad === city) ??
    [];
  const [center, setCenter] = useState(
    String(centerRows[0]?.centro_comercial ?? "Sin centro disponible"),
  );
  const referencePrice = initial.price;
  return (
    <>
      <div className="simulation-toolbar">
        <div className="scenario-tabs" aria-label="Escenario">
          {Object.keys(multipliers).map((s) => (
            <button
              key={s}
              className={scenario === s ? "active" : ""}
              aria-pressed={scenario === s}
              onClick={() => setScenario(s as Scenario)}
            >
              {s[0].toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
        <div className="toolbar-actions">
          <label className="horizon-select">
            <span>Horizonte</span>
            <select
              value={p.months}
              onChange={(e) => update("months", +e.target.value)}
            >
              {[1, 2, 3, 6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "mes" : "meses"}
                </option>
              ))}
            </select>
          </label>
          <button
            className="button button-secondary"
            onClick={() => setShowParams(!showParams)}
            aria-expanded={showParams}
          >
            <SlidersHorizontal size={16} />
            Parámetros
          </button>
        </div>
      </div>
      <div className="notice">
        <Info size={17} />
        <p>
          Proyecciones basadas en supuestos editables.{" "}
          {scenario === "personalizado"
            ? "Define tu multiplicador de demanda."
            : `Demanda ${scenario}: ${percent(multipliers[scenario] * 100)} del supuesto base.`}{" "}
          La preferencia de la encuesta no se usa como conversión.
        </p>
      </div>
      {scenario === "personalizado" && (
        <label className="custom-demand">
          Demanda respecto al escenario base (%)
          <input
            type="number"
            min="0"
            max="500"
            value={custom}
            onChange={(e) => setCustom(+e.target.value)}
          />
        </label>
      )}
      {showParams && (
        <section className="parameter-panel">
          <div className="panel-heading">
            <div>
              <h2>Construye tu escenario</h2>
              <p>Los cambios se reflejan inmediatamente en los resultados.</p>
            </div>
            <button
              className="button button-plain"
              onClick={() => {
                setP(initial);
                setScenario("base");
                setCustom(100);
              }}
            >
              <RotateCcw size={15} />
              Restablecer
            </button>
          </div>
          <label className="select-field center-field">
            Centro comercial
            <select
              value={center}
              onChange={(e) => {
                setCenter(e.target.value);
                const row = centerRows.find(
                  (r) => r.centro_comercial === e.target.value,
                );
                if (row)
                  setP((prev) => ({
                    ...prev,
                    visitors: numberCell(row.visitantes_diarios),
                    passers: numberCell(row.transeuntes_diarios),
                    conversion: numberCell(row.conversion),
                  }));
              }}
            >
              {centerRows.length ? (
                centerRows.map((row) => (
                  <option key={String(row.centro_comercial)}>
                    {String(row.centro_comercial)}
                  </option>
                ))
              ) : (
                <option>Sin centro disponible</option>
              )}
            </select>
          </label>
          {groups.map((g, i) => (
            <details key={g.title} open={i === 1}>
              <summary>
                {g.title}
                <span>{g.fields.length} parámetros</span>
              </summary>
              <p className="form-description">{g.description}</p>
              <div className="form-grid">
                {g.fields.map((f) => (
                  <label key={f.key} className="number-field">
                    <span>{f.label}</span>
                    <div>
                      <input
                        type="number"
                        min={f.min ?? 0}
                        max={f.max}
                        step={f.step ?? 1}
                        value={p[f.key]}
                        onChange={(e) => update(f.key, e.target.valueAsNumber)}
                        aria-describedby={f.hint ? `hint-${f.key}` : undefined}
                      />
                      <span>{f.unit}</span>
                    </div>
                    {f.hint && (
                      <small id={`hint-${f.key}`}>
                        {f.hint} Precio de referencia: {money(referencePrice)}.
                      </small>
                    )}
                  </label>
                ))}
              </div>
            </details>
          ))}
        </section>
      )}
      {result.error && (
        <div role="alert" className="error-state">
          <Info size={18} />
          <p>{result.error}</p>
        </div>
      )}
      {r && first && last && (
        <>
          <div className="metrics">
            <Metric
              label="Ganancia neta mensual"
              value={money(first.net)}
              detail="Primer mes · después de impuestos"
              icon={Wallet}
            />
            <Metric
              label="Ganancia acumulada"
              value={money(last.accumulatedProfit)}
              detail={`Utilidad neta en ${p.months} ${p.months === 1 ? "mes" : "meses"}`}
              icon={TrendingUp}
              color="pink"
            />
            <Metric
              label="Inversión inicial"
              value={money(r.investment)}
              detail={`${integer(p.chairs)} sillones + implementación`}
              icon={Armchair}
              color="mint"
            />
            <Metric
              label="Recuperación de inversión"
              value={
                r.payback === null
                  ? "No alcanzada"
                  : `${r.payback.toFixed(1)} meses`
              }
              detail={
                r.payback === null
                  ? "Dentro del horizonte seleccionado"
                  : "Según el flujo al inversionista"
              }
              icon={Gauge}
              color="yellow"
            />
          </div>
          {section === "riesgo" ? (
            <Risk
              key={JSON.stringify(p)}
              p={p}
              referencePrice={referencePrice}
            />
          ) : section === "optimizacion" ? (
            <Optimization p={p} referencePrice={referencePrice} />
          ) : section === "ranking" ? (
            <Ranking catalog={catalog} p={p} />
          ) : (
            <>
              {(section === "resumen" || section === "comercial") && (
                <div className="insight-banner">
                  <span className="insight-symbol">
                    <Sparkles size={22} />
                  </span>
                  <div>
                    <span className="eyebrow">TU ESCENARIO, EN CONTEXTO</span>
                    <h2>
                      {first.net > 0
                        ? "El escenario genera utilidad operativa."
                        : "El escenario necesita ajustes para generar utilidad."}
                    </h2>
                    <p>
                      Con {integer(first.sessions)} sesiones al mes y{" "}
                      {percent(first.occupancy)} de ocupación, el margen neto
                      del primer mes es{" "}
                      {first.revenue > 0
                        ? percent((first.net / first.revenue) * 100)
                        : "no calculable"}
                      . Son resultados del supuesto, no una garantía comercial.
                    </p>
                  </div>
                </div>
              )}
              {(section === "demanda" || section === "comercial") && (
                <div className="metrics metrics-three">
                  <Metric
                    label="Capacidad máxima diaria"
                    value={integer(r.dailyCapacity)}
                    detail="Sesiones equivalentes con disponibilidad"
                    icon={Armchair}
                  />
                  <Metric
                    label="Sesiones vendidas / mes"
                    value={integer(first.sessions)}
                    detail="Limitadas por la capacidad operativa"
                    icon={UsersIcon}
                    color="pink"
                  />
                  <Metric
                    label="Ocupación estimada"
                    value={percent(first.occupancy)}
                    detail={`${integer(p.passers)} personas frente a la isla al día`}
                    icon={Gauge}
                    color="mint"
                  />
                </div>
              )}
              <div className="chart-grid">
                <ChartCard
                  title={
                    section === "ganancias"
                      ? "Cómo evoluciona tu ganancia"
                      : "Tres escenarios, una decisión informada"
                  }
                  subtitle={`Ganancia neta acumulada · proyección a ${p.months} meses`}
                  option={lines(
                    r.months.map((m) => `Mes ${m.month}`),
                    compare.map((c) => ({
                      name: c.name,
                      values: c.result.months.map((m) => m.accumulatedProfit),
                    })),
                    true,
                  )}
                  rows={r.months.map((m, i) => ({
                    Mes: m.month,
                    ...Object.fromEntries(
                      compare.map((c) => [
                        c.name,
                        Math.round(c.result.months[i].accumulatedProfit),
                      ]),
                    ),
                  }))}
                  source="Motor financiero · supuestos editables"
                  insight="Cada escenario cambia únicamente la demanda; conserva los costos y la configuración."
                />
                <ChartCard
                  title="El camino para recuperar tu inversión"
                  subtitle="Flujo de caja acumulado después de la inversión del inversionista"
                  option={lines(
                    ["Inicio", ...r.months.map((m) => `Mes ${m.month}`)],
                    [
                      {
                        name: "Flujo acumulado",
                        values: [
                          -r.equity,
                          ...r.months.map((m) => m.cumulative),
                        ],
                      },
                    ],
                    true,
                  )}
                  rows={[
                    { Mes: 0, "Flujo acumulado (S/)": -r.equity },
                    ...r.months.map((m) => ({
                      Mes: m.month,
                      "Flujo acumulado (S/)": Math.round(m.cumulative),
                    })),
                  ]}
                  source="Motor financiero · supuestos editables"
                  insight="La inversión se recupera cuando el flujo acumulado alcanza cero."
                />
              </div>
              {section === "demanda" && (
                <ChartCard
                  title="De visitantes a sesiones"
                  subtitle="Estimaciones del primer mes"
                  option={bars(
                    [
                      {
                        name: "Visitantes potenciales",
                        value: p.visitors * p.days,
                        count: 0,
                      },
                      {
                        name: "Frente a la isla",
                        value: p.passers * p.days,
                        count: 0,
                      },
                      {
                        name: "Consumidores estimados",
                        value: Math.floor(
                          ((p.passers * p.conversion) / 100) *
                            (scenario === "personalizado"
                              ? custom / 100
                              : multipliers[scenario]) *
                            p.days,
                        ),
                        count: 0,
                      },
                      {
                        name: "Sesiones vendidas",
                        value: first.sessions,
                        count: 0,
                      },
                    ],
                    true,
                    "",
                  )}
                  rows={[
                    {
                      Indicador: "Visitantes potenciales",
                      Personas: p.visitors * p.days,
                    },
                    {
                      Indicador: "Frente a la isla",
                      Personas: p.passers * p.days,
                    },
                    {
                      Indicador: "Sesiones vendidas",
                      Personas: first.sessions,
                    },
                  ]}
                  source="Supuesto: una sesión por consumidor; sin repetición"
                />
              )}
              <section className="financial-summary">
                <div className="panel-heading">
                  <div>
                    <h2>Los números detrás del escenario</h2>
                    <p>Primer mes · valores en soles</p>
                  </div>
                  <button
                    className="button button-plain"
                    onClick={() =>
                      download(
                        Papa.unparse(
                          r.months.map((m) => ({
                            Mes: m.month,
                            Ingresos: m.revenue,
                            Costos_fijos: m.fixed,
                            Costos_variables: m.variable,
                            Impuestos: m.taxes,
                            Utilidad_neta: m.net,
                            Flujo_caja: m.cash,
                            Flujo_acumulado: m.cumulative,
                          })),
                        ),
                        "proyeccion-alba.csv",
                      )
                    }
                  >
                    <Download size={15} />
                    Exportar proyección
                  </button>
                </div>
                <div className="financial-grid">
                  {[
                    ["Ingresos brutos", money(first.revenue)],
                    ["Costos fijos", money(first.fixed)],
                    ["Costos variables + comisiones", money(first.variable)],
                    [
                      "Gastos totales contables",
                      money(
                        first.fixed +
                          first.variable +
                          p.depreciation +
                          first.interest,
                      ),
                    ],
                    ["Impuestos estimados", money(first.taxes)],
                    [
                      "Depreciación (sin salida de caja)",
                      money(p.depreciation),
                    ],
                    ["Intereses", money(first.interest)],
                    ["Amortización de deuda", money(first.principal)],
                    ["Flujo de caja mensual", money(first.cash)],
                    [
                      "Punto de equilibrio contable",
                      r.breakEven === null
                        ? "Sin margen de contribución"
                        : `${integer(r.breakEven)} sesiones/mes`,
                    ],
                    [
                      "ROI contable del proyecto",
                      r.roi === null ? "No calculable" : percent(r.roi),
                    ],
                    ["VAN del inversionista", money(r.npv)],
                    [
                      "TIR anualizada del inversionista",
                      r.irrAnnual === null
                        ? "No calculable"
                        : percent(r.irrAnnual),
                    ],
                    ["Flujo después de inversión", money(last.cumulative)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <span>{label}</span>
                      <strong>{value}</strong>
                      <small className="indicator-explanation">
                        {indicatorHelp(label)}
                      </small>
                    </div>
                  ))}
                </div>
                <p className="footnote">
                  Utilidad neta = ingresos − costos − depreciación − intereses −
                  impuestos. Flujo de caja = utilidad + depreciación −
                  amortización. No se asume devolución de garantía ni venta de
                  activos al cierre. Impuesto editable: no sustituye un cálculo
                  tributario.
                </p>
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
const UsersIcon = Target;
