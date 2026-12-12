import type { Catalog } from "@/types/data";
import { rows } from "@/features/analysis/commercialData";
import { simulate, type Inputs } from "@/utils/financial/engine";
import {
  parameterError,
  locationContext,
  type Draft,
  type Parameter,
} from "./resolver";
import {
  blankExpenses,
  resolveExpenses,
  coreExpenseFields,
  numeric,
} from "./expenses";
export function expenseCoreParameters(draft: Draft): Parameter[] {
  return coreExpenseFields.map((field) => ({
    value: draft.values[field.key] ?? null,
    source: "Usuario",
    column: field.key,
    location: "Escenario seleccionado",
    status: "Personalizado",
    modified: Object.hasOwn(draft.values, field.key),
    required:
      draft.mode !== "target" ||
      !["conversion_pago", "crecimiento_mensual"].includes(field.key),
    group: "Parámetros principales",
    description:
      field.key === "conversion_pago"
        ? "Porcentaje estimado de personas frente al módulo que pagarían una sesión; no es intención de encuesta."
        : "Dato ingresado directamente por el usuario para este escenario.",
    ...field,
  }));
}
export function referencePackage(c: Catalog, draft: Draft) {
  const setup = draft.expenses ?? blankExpenses();
  return (
    rows(c, "tarifas_propuestas").find((r) => r.plan === setup.referencePlan) ??
    rows(c, "tarifas_propuestas")[0]
  );
}
export function resolveDraftExpenses(
  c: Catalog,
  mall: string,
  moduleId: string,
  draft: Draft,
) {
  const plan = referencePackage(c, draft),
    price = numeric(plan?.precio_pen),
    traffic = numeric(draft.values.trafico_frente_diario),
    conversion = numeric(draft.values.conversion_pago),
    days = numeric(draft.values.dias_mes);
  const revenue =
    draft.mode === "target"
      ? 0
      : traffic !== null &&
          conversion !== null &&
          days !== null &&
          price !== null
        ? ((traffic * conversion) / 100) * days * price
        : null;
  return resolveExpenses(
    c,
    mall,
    moduleId,
    draft.expenses ?? blankExpenses(),
    revenue,
    draft.months,
  );
}
export function prepareExpenseModel(
  c: Catalog,
  mall: string,
  moduleId: string,
  draft: Draft,
  months = draft.months,
) {
  const invalid = expenseCoreParameters(draft).filter((p) => parameterError(p));
  if (invalid.length)
    throw new Error(
      invalid.map((p) => `${p.label}: ${parameterError(p)}`).join(". "),
    );
  const setup = draft.expenses ?? blankExpenses(),
    adjusted = { ...draft, months },
    cost = resolveDraftExpenses(c, mall, moduleId, adjusted),
    plan = referencePackage(c, draft);
  if (cost.initial.total === null || cost.monthly.total === null)
    throw new Error(
      [...cost.initial.missing, ...cost.monthly.missing].join(". "),
    );
  const initial = cost.initial.total,
    monthly = cost.monthly.total,
    price = numeric(plan?.precio_pen),
    duration = numeric(plan?.duracion_min);
  if (price === null || price <= 0 || duration === null || duration <= 0)
    throw new Error(
      "El paquete de referencia necesita precio y duración válidos en tarifas_propuestas.csv.",
    );
  const n = (key: string, fallback?: number) => {
    const v = numeric(draft.values[key]);
    if (v !== null) return v;
    if (fallback !== undefined) return fallback;
    throw new Error(`Falta ${key}`);
  };
  const depreciation = cost.depreciation ?? 0;
  if (
    setup.monthlyMode === "manual" &&
    cost.depreciation !== null &&
    depreciation > monthly
  )
    throw new Error(
      "La depreciación incluida no puede superar el gasto mensual total manual.",
    );
  const loan = n("prestamo", 0),
    interest = n("interes_anual", 0),
    loanMonths = n("plazo_prestamo", 1);
  if (
    loan > 0 &&
    ["interes_anual", "plazo_prestamo"].some(
      (key) => numeric(draft.values[key]) === null,
    )
  )
    throw new Error(
      "Completa tasa y plazo del préstamo en el detalle financiero.",
    );
  const p: Inputs = {
    visitors: n("trafico_frente_diario"),
    passers: n("trafico_frente_diario"),
    conversion: draft.mode === "target" ? 0 : n("conversion_pago"),
    growth: draft.mode === "target" ? 0 : n("crecimiento_mensual"),
    price,
    duration,
    chairs: numeric(cost.value("sillones")) ?? 1,
    cleaning: 0,
    hours: 0,
    days: n("dias_mes"),
    availability: 0,
    chairCost: 0,
    infrastructure: 0,
    installation: 0,
    transport: 0,
    permits: 0,
    launch: 0,
    deposit: 0,
    workingCapital: 0,
    otherSetup: 0,
    rent: 0,
    staff: 0,
    electricity: 0,
    maintenance: 0,
    cleaningCost: 0,
    marketing: 0,
    otherCosts: 0,
    variable: 0,
    commission: 0,
    tax: 0,
    depreciation,
    loan,
    interest,
    loanMonths,
    discount: n("tasa_descuento", 0),
    months,
    elasticity: 0,
  };
  const run = (conversion = p.conversion, factor = 1) =>
    simulate({ ...p, conversion }, factor, price, {
      initialInvestment: initial,
      ignoreCapacity: true,
      preciseSessions: true,
      dailyDemand: (i) =>
        Math.min(
          p.passers,
          ((p.passers * conversion) / 100) * factor * (1 + p.growth / 100) ** i,
        ),
      costs: (i, revenue, loanInterest = 0) => {
        const m = cost.monthlyAt(revenue, i);
        if (m.total === null) throw new Error(m.missing.join(". "));
        if (m.total < depreciation + loanInterest)
          throw new Error(
            "El gasto mensual declarado no cubre depreciación e intereses del préstamo.",
          );
        return {
          expense: m.total - depreciation - loanInterest,
          cashAdjustment: m.cashAdjustment,
        };
      },
    });
  const result = run();
  if (
    Object.values(result).some(
      (v) => typeof v === "number" && !Number.isFinite(v),
    ) ||
    result.months.some((m) => Object.values(m).some((v) => !Number.isFinite(v)))
  )
    throw new Error("Los parámetros generan importes fuera de rango.");
  const monthlyRate = interest / 1200;
  const netAtSessions = (sessions: number) => {
    const m = cost.monthlyAt(sessions * price, 0);
    if (m.total === null) throw new Error(m.missing.join(". "));
    return sessions * price - m.total;
  };
  const requiredFor = (target: number) => {
    let high = 1;
    while (netAtSessions(high) < target && high < 1e10) high *= 2;
    if (netAtSessions(high) < target) return null;
    let low = 0;
    for (let i = 0; i < 100; i++) {
      const mid = (low + high) / 2;
      if (netAtSessions(mid) >= target) high = mid;
      else low = mid;
    }
    const sessions = Math.ceil(high - 1e-8),
      daily = sessions / p.days,
      conversion =
        p.passers > 0 ? (daily / p.passers) * 100 : sessions === 0 ? 0 : null;
    return {
      sessions,
      daily,
      conversion,
      occupancy: null,
      chairsNeeded: null,
      viable: conversion !== null && conversion <= 100,
      target,
    };
  };
  const targetValue = n("meta_utilidad", 0),
    target = draft.mode === "target" ? requiredFor(targetValue) : null;
  return {
    startMonth: String(draft.values.mes_inicio),
    recoveryGoal: numeric(draft.values.meta_recuperacion),
    p,
    plans: [{ name: String(plan.plan), price, duration, share: 1 }],
    ticket: price,
    price,
    duration,
    demandDaily: (p.passers * p.conversion) / 100,
    context: locationContext(c, mall, moduleId),
    run,
    result,
    target,
    breakEven: requiredFor(0),
    requiredFor,
    netAtSessions,
    commercialAt: (i: number, revenue: number) => {
      const m = cost.monthlyAt(revenue, i);
      return {
        expense: (m.total ?? 0) - depreciation,
        cashAdjustment: m.cashAdjustment,
        interest: loan * monthlyRate,
      };
    },
    operating: 0,
    reserve:
      cost.initial.parts.find((p) => p.name === "Capital de trabajo")?.value ??
      0,
    guarantee: cost.initial.parts
      .filter((p) => /garantía|fianza/i.test(p.name))
      .reduce((s, p) => s + p.value, 0),
    entry: numeric(cost.value("pie_ingreso_pen")) ?? 0,
    capex: 0,
    commercialFixed: cost.monthly.fixed ?? monthly,
    dailyCapacity: 0,
    contractMonths:
      numeric(
        c.condiciones_comerciales?.rows.find(
          (r) => r.mall_id === mall && r.modulo_id === moduleId,
        )?.contrato_anios,
      )! * 12,
    investmentParts: cost.initial.parts,
    warnings: [
      "Los importes parciales del CSV no se suman nuevamente a sus componentes.",
      "La proyección supone una sesión por comprador; no estima ocupación ni capacidad sin horarios operativos.",
      ...(setup.monthlyMode === "manual"
        ? [
            "El gasto mensual manual se utiliza como total constante; sus componentes no se agregan otra vez.",
          ]
        : []),
      ...(!cost.netComplete
        ? [
            "El resultado con los gastos declarados no se presenta como utilidad neta completa: falta confirmar impuestos, depreciación y cobertura de gastos.",
          ]
        : []),
    ],
    cost,
    netComplete: cost.netComplete,
    cashComplete: cost.netComplete && cost.depreciation !== null,
    capacityKnown: false,
  };
}
export type ExpenseProjection = ReturnType<typeof prepareExpenseModel>;
