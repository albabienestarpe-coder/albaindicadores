"use client";
import { useEffect, useState } from "react";
import type { Catalog } from "@/types/data";
import { useWorkspace } from "@/components/layout/WorkspaceProvider";
import { blankDraft } from "./resolver";
import { blankExpenses, numeric, expenseRow } from "./expenses";
import { referencePackage } from "./expenseModel";
import {
  simpleExpenseDraft,
  applyInitialAmount,
  initialAmount,
} from "./simpleExpenses";
import {
  limaDate,
  exchangeSource,
  type PeruExchangeRate,
} from "@/services/exchangeRate";
import { money } from "@/utils/format";
export function SimpleExpenseEditor({
  catalog: c,
  mall,
  moduleId,
}: {
  catalog: Catalog;
  mall: string;
  moduleId: string;
}) {
  const { drafts, setDrafts } = useWorkspace(),
    key = `${mall}|${moduleId}`,
    draft = drafts[key] ?? blankDraft();
  const e = draft.expenses ?? blankExpenses(),
    month = limaDate().slice(0, 7),
    source = expenseRow(c, mall, moduleId),
    plan = referencePackage(c, draft);
  const [rate, setRate] = useState<PeruExchangeRate | null>(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [refresh, setRefresh] = useState(0);
  useEffect(() => {
    setDrafts((current) => {
      const old = current[key] ?? blankDraft(),
        next = simpleExpenseDraft(c, mall, moduleId, old, month);
      return next === old ? current : { ...current, [key]: next };
    });
  }, [c, mall, moduleId, key, month, setDrafts]);
  useEffect(() => {
    let active = true;
    const read = async () => {
      try {
        const r = await fetch(
          `/api/exchange-rate/${refresh ? "?refresh=1" : ""}`,
          { cache: "no-store" },
        );
        if (!r.ok)
          throw new Error(
            "No se pudo consultar el tipo de cambio. Puedes trabajar en soles.",
          );
        const data = (await r.json()) as PeruExchangeRate;
        if (!Number.isFinite(data.value) || data.value <= 0)
          throw new Error("Tipo de cambio no disponible.");
        if (active) {
          setRate(data);
          setError("");
        }
      } catch (err) {
        if (active) setError((err as Error).message);
      } finally {
        if (active) setLoading(false);
      }
    };
    void read();
    const interval = setInterval(() => void read(), 3600000),
      onFocus = () => void read();
    window.addEventListener("focus", onFocus);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [refresh]);
  useEffect(() => {
    if (!rate) return;
    setDrafts((current) => {
      const d = current[key];
      if (
        !d ||
        d.expenses?.initialCurrency !== "USD" ||
        (d.expenses.exchangeRate?.value === rate.value &&
          d.expenses.exchangeRate?.date === rate.date)
      )
        return current;
      return {
        ...current,
        [key]: applyInitialAmount(
          d,
          d.expenses.initialAmount ?? null,
          "USD",
          rate,
        ),
      };
    });
  }, [rate, key, setDrafts]);
  const update = (fn: (d: typeof draft) => typeof draft) =>
    setDrafts((current) => ({
      ...current,
      [key]: fn(
        simpleExpenseDraft(
          c,
          mall,
          moduleId,
          current[key] ?? blankDraft(),
          month,
        ),
      ),
    }));
  const setCore = (field: string, value: number | string | null) =>
    update((d) => ({
      ...d,
      values: {
        ...d.values,
        [field]:
          value ??
          (field === "crecimiento_mensual"
            ? 0
            : field === "mes_inicio"
              ? month
              : null),
      },
    }));
  const numberValue = (raw: string) => (raw.trim() === "" ? null : Number(raw));
  const currency = e.initialCurrency ?? "PEN",
    availableRate = rate ?? e.exchangeRate;
  return (
    <section
      className="simple-expense-editor"
      aria-label="Editar escenario económico"
    >
      <h2>Editar escenario económico</h2>
      <p>
        Ingresa tus dos gastos totales y tres datos de atención. No necesitas
        desglosar gastos para calcular.
      </p>
      <div className="simple-expense-fields">
        <label className="number-field">
          Inversión inicial total ({currency === "USD" ? "US$" : "S/"})
          <input
            type="number"
            min="0"
            step="any"
            data-parameter="gasto_inicial"
            value={initialAmount(draft) ?? ""}
            onChange={(ev) =>
              update((d) =>
                applyInitialAmount(
                  d,
                  numberValue(ev.target.value),
                  currency,
                  availableRate,
                ),
              )
            }
          />
        </label>
        <label className="select-field">
          Moneda de la inversión
          <select
            value={currency}
            onChange={(ev) =>
              update((d) => {
                const nextCurrency = ev.target.value as "PEN" | "USD";
                const oldAmount = initialAmount(d);
                const amount =
                  oldAmount === null
                    ? null
                    : nextCurrency === currency
                      ? oldAmount
                      : nextCurrency === "USD" && availableRate
                        ? oldAmount / availableRate.value
                        : numeric(d.expenses?.values.gasto_inicial);
                return applyInitialAmount(
                  d,
                  amount,
                  nextCurrency,
                  availableRate,
                );
              })
            }
          >
            <option value="PEN">Soles (S/)</option>
            <option value="USD" disabled={!availableRate}>
              Dólares (US$)
            </option>
          </select>
        </label>
        <label className="number-field">
          Gasto mensual total (S/)
          <input
            type="number"
            min="0"
            step="any"
            data-parameter="gasto_mensual"
            value={numeric(e.values.gasto_mensual) ?? ""}
            onChange={(ev) =>
              update((d) => ({
                ...d,
                expenses: {
                  ...d.expenses!,
                  monthlyMode: "manual",
                  values: {
                    ...d.expenses!.values,
                    gasto_mensual: numberValue(ev.target.value),
                  },
                },
              }))
            }
          />
        </label>
        {(
          [
            ["trafico_frente_diario", "Personas que pasan al día", undefined],
            ["conversion_pago", "Porcentaje que compraría (%)", 100],
            ["dias_mes", "Días de atención al mes", 31],
          ] as const
        ).map(([field, label, max]) => (
          <label className="number-field" key={field}>
            {label}
            <input
              type="number"
              min="0"
              max={max}
              step={field === "dias_mes" ? 1 : "any"}
              data-parameter={field}
              value={numeric(draft.values[field]) ?? ""}
              onChange={(ev) => setCore(field, numberValue(ev.target.value))}
            />
          </label>
        ))}
      </div>
      <p className="footnote">
        El porcentaje de compradores es tu estimación del negocio; no es el tipo
        de cambio del dólar.
      </p>
      <div className="exchange-rate-reference">
        <span>
          {rate
            ? `US$ 1 = S/ ${rate.value.toFixed(3)} · último dato: ${rate.date.split("-").reverse().join("/")} · SBS venta, publicado por BCRP`
            : loading
              ? "Consultando el tipo de cambio del Perú…"
              : error || "Tipo de cambio no disponible"}
        </span>
        <button
          className="button button-secondary"
          type="button"
          onClick={() => setRefresh((v) => v + 1)}
        >
          Actualizar tipo de cambio
        </button>
        <a
          href={rate?.source ?? exchangeSource}
          target="_blank"
          rel="noreferrer"
        >
          Fuente BCRP
        </a>
        {rate?.stale && (
          <span>
            Consulta sin conexión: se conserva el último dato obtenido, no una
            cotización nueva.
          </span>
        )}
        {currency === "USD" && (
          <strong>
            {numeric(e.values.gasto_inicial) !== null
              ? `Inversión convertida: ${money(numeric(e.values.gasto_inicial)!)}`
              : "Falta un tipo de cambio válido para convertir la inversión."}
          </strong>
        )}
        {error && rate && (
          <span>{error} Se conserva la fecha del último dato obtenido.</span>
        )}
      </div>
      <p className="footnote">
        Tarifa utilizada: {String(plan?.plan ?? "sin tarifa")} ·{" "}
        {typeof plan?.precio_pen === "number"
          ? money(plan.precio_pen)
          : "pendiente"}{" "}
        por sesión, según el CSV. El gasto mensual se usa exactamente como lo
        ingresas.
      </p>
      <details className="simple-projection-options">
        <summary>Opciones de proyección (opcional)</summary>
        <div className="parameter-fields">
          <label className="select-field">
            Paquete de referencia
            <select
              value={String(plan?.plan ?? "")}
              onChange={(ev) =>
                update((d) => ({
                  ...d,
                  expenses: { ...d.expenses!, referencePlan: ev.target.value },
                }))
              }
            >
              {c.tarifas_propuestas?.rows.map((p) => (
                <option key={String(p.plan)} value={String(p.plan)}>
                  {String(p.plan)} · {money(Number(p.precio_pen))}
                </option>
              ))}
            </select>
          </label>
          <label className="select-field">
            Meses a proyectar
            <select
              value={draft.months}
              onChange={(ev) =>
                update((d) => ({ ...d, months: Number(ev.target.value) }))
              }
            >
              {[1, 2, 3, 6, 12, 24].map((n) => (
                <option key={n} value={n}>
                  {n} meses
                </option>
              ))}
            </select>
          </label>
          <label className="number-field">
            Crecimiento mensual (%)
            <input
              type="number"
              min="-99.99"
              max="100"
              data-parameter="crecimiento_mensual"
              value={numeric(draft.values.crecimiento_mensual) ?? 0}
              onChange={(ev) =>
                setCore("crecimiento_mensual", numberValue(ev.target.value))
              }
            />
          </label>
          <label className="number-field">
            Mes de inicio
            <input
              type="month"
              data-parameter="mes_inicio"
              value={String(draft.values.mes_inicio ?? month)}
              onChange={(ev) => setCore("mes_inicio", ev.target.value || null)}
            />
          </label>
        </div>
        <p className="footnote">
          Por defecto: crecimiento 0 % y mes actual. Puedes editarlos; no hace
          falta completar componentes de gasto.
        </p>
        <label className="report-check">
          <input
            type="checkbox"
            checked={Boolean(e.totalCoverageConfirmed)}
            onChange={(ev) =>
              update((d) => ({
                ...d,
                expenses: {
                  ...d.expenses!,
                  totalCoverageConfirmed: ev.target.checked,
                  monthlyReviewed: ev.target.checked,
                  taxCoverage: ev.target.checked ? "included" : "pending",
                },
              }))
            }
          />
          Confirmo que mi gasto mensual total incluye todos los gastos,
          impuestos y depreciación aplicables.
        </label>
        <p className="footnote">
          Esta confirmación permite denominar el resultado utilidad neta
          estimada. No es necesaria para ver el saldo del presupuesto. La
          recuperación sigue siendo aproximada si no se conoce la composición de
          caja.
        </p>
      </details>
      <details className="simple-csv-reference">
        <summary>Ver referencias del CSV (opcional)</summary>
        <p>Los importes del CSV son parciales y no se suman a tus totales.</p>
        <p>
          Parcial inicial documentado:{" "}
          {typeof source?.gasto_inicial_parcial_pen === "number"
            ? money(source.gasto_inicial_parcial_pen)
            : "sin dato"}
          . Parcial mensual documentado:{" "}
          {typeof source?.gasto_mensual_parcial_pen === "number"
            ? money(source.gasto_mensual_parcial_pen)
            : "sin dato"}
          .
        </p>
      </details>
    </section>
  );
}
