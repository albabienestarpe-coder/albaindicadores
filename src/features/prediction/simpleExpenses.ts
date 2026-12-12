import type { Catalog } from "@/types/data";
import { blankDraft, type Draft } from "./resolver";
import { blankExpenses, numeric, expenseRow } from "./expenses";
import { resolveDraftExpenses } from "./expenseModel";
import type { PeruExchangeRate } from "@/services/exchangeRate";
export function simpleExpenseDraft(
  c: Catalog,
  mall: string,
  moduleId: string,
  d: Draft = blankDraft(),
  month: string,
): Draft {
  const e = d.expenses ?? blankExpenses();
  const row = expenseRow(c, mall, moduleId);
  const sourceValue = (
    key: string,
    fallback: import("@/types/data").Cell = null,
  ) =>
    Object.hasOwn(d.values, key) ? d.values[key] : (row?.[key] ?? fallback);
  const cost = resolveDraftExpenses(c, mall, moduleId, d);
  const next: Draft = {
    ...d,
    mode: "earn",
    months:
      !d.expenses && typeof row?.horizonte_meses === "number"
        ? row.horizonte_meses
        : d.months,
    values: {
      ...d.values,
      trafico_frente_diario: sourceValue("trafico_frente_diario"),
      conversion_pago: sourceValue("conversion_pago"),
      dias_mes: sourceValue("dias_mes"),
      crecimiento_mensual: sourceValue("crecimiento_mensual", 0),
      mes_inicio: sourceValue("mes_inicio", month),
    },
    expenses: {
      ...e,
      initialMode: "manual",
      monthlyMode: "manual",
      referencePlan:
        e.referencePlan ??
        (typeof row?.plan_referencia === "string"
          ? row.plan_referencia
          : undefined),
      ...(!d.expenses && row?.gastos_completos_confirmados === true
        ? {
            totalCoverageConfirmed: true,
            monthlyReviewed: true,
            taxCoverage: "included" as const,
          }
        : {}),
      values: {
        ...e.values,
        ...(!Object.hasOwn(e.values, "depreciacion_mensual_pen") &&
        typeof row?.depreciacion_mensual_pen === "number"
          ? { depreciacion_mensual_pen: row.depreciacion_mensual_pen }
          : {}),
        ...(e.initialMode === "auto"
          ? { gasto_inicial: cost.initial.total }
          : {}),
        ...(e.monthlyMode === "auto"
          ? { gasto_mensual: cost.monthly.total }
          : {}),
      },
    },
  };
  return JSON.stringify(next) === JSON.stringify(d) ? d : next;
}
export function applyInitialAmount(
  d: Draft,
  amount: number | null,
  currency: "PEN" | "USD",
  rate?: PeruExchangeRate,
): Draft {
  const e = d.expenses ?? blankExpenses(),
    converted =
      amount === null
        ? null
        : currency === "PEN"
          ? amount
          : rate
            ? Math.round(amount * rate.value * 100) / 100
            : null;
  return {
    ...d,
    expenses: {
      ...e,
      initialMode: "manual",
      initialCurrency: currency,
      initialAmount: amount,
      exchangeRate: currency === "USD" ? rate : e.exchangeRate,
      values: {
        ...e.values,
        gasto_inicial:
          converted !== null && Number.isFinite(converted) ? converted : null,
      },
    },
  };
}
export function initialAmount(d: Draft) {
  return d.expenses?.initialCurrency === "USD"
    ? (d.expenses.initialAmount ?? null)
    : numeric(d.expenses?.values.gasto_inicial);
}
