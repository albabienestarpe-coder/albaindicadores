import type { Catalog } from "@/types/data";
import { profitMargin } from "@/utils/financial/engine";
import { studySummary } from "@/features/analysis/studySummary";
import { rows, surveyMall } from "@/features/analysis/commercialData";
import { locations } from "@/features/analysis/commercialData";
import {
  prepareExpenseModel,
  resolveDraftExpenses,
  type ExpenseProjection,
} from "@/features/prediction/expenseModel";
import { blankDraft, type Draft } from "@/features/prediction/resolver";
import { simpleExpenseDraft } from "@/features/prediction/simpleExpenses";
import { limaDate } from "@/services/exchangeRate";
import { economicCompliance } from "./economicRules";

// Report scope only. Existing modules retain Trujillo.
export const reportSites = Object.keys(surveyMall).filter(
  (site) => surveyMall[site] !== "TRU",
);
export type DecisionCriteria = {
  commerce: string;
  brand: string;
  economics: string;
  minIntent: string;
  minConcept: string;
  roiTarget: string;
  scaleConfirmed: boolean;
  accepted: boolean;
};
export const blankCriteria = (): DecisionCriteria => ({
  commerce: "",
  brand: "",
  economics: "",
  minIntent: "",
  minConcept: "",
  roiTarget: "",
  scaleConfirmed: false,
  accepted: false,
});
export type Review = {
  signature: string;
  operations: boolean;
  documents: boolean;
};
export type ReportSettings = {
  criteria: DecisionCriteria;
  reviews: Record<string, Review>;
};
export const blankReport = (): ReportSettings => ({
  criteria: blankCriteria(),
  reviews: {},
});
export function criteriaError(c: DecisionCriteria) {
  const num = (v: string) => v.trim() !== "" && Number.isFinite(Number(v));
  if (
    ![c.commerce, c.economics].every(
      (v) => num(v) && Number(v) >= 0 && Number(v) <= 100,
    ) ||
    Number(c.commerce) + Number(c.economics) <= 0
  )
    return "Define los dos pesos entre 0 y 100 y una suma mayor que cero.";
  if (![c.minIntent].every((v) => num(v) && Number(v) >= 0 && Number(v) <= 100))
    return "Define la intención mínima entre 0 y 100 %.";
  if (!num(c.roiTarget) || Number(c.roiTarget) <= 0)
    return "Define un ROI objetivo positivo para normalizar la dimensión económica.";
  if (!c.accepted)
    return "Confirma los criterios propuestos para habilitar una decisión condicionada.";
  return "";
}
export function decisionCriteriaFromCSV(
  c: Catalog,
  saved: DecisionCriteria,
): DecisionCriteria {
  if (
    [saved.commerce, saved.economics, saved.minIntent, saved.roiTarget].some(
      (v) => v.trim() !== "",
    )
  )
    return saved;
  const mapping = {
    commerce: "peso_comercial_pct",
    economics: "peso_economico_pct",
    minIntent: "intencion_minima_pct",
    roiTarget: "roi_objetivo_pct",
  } as const;
  const criteria = { ...saved };
  const entries = Object.entries(mapping).map(([key, name]) => ({
    key: key as keyof typeof mapping,
    row: rows(c, "entradas_simulador").find((r) => r.campo === name),
  }));
  for (const { key, row } of entries)
    if (typeof row?.valor === "number" && Number.isFinite(row.valor))
      criteria[key] = String(row.valor);
  criteria.accepted = entries.every(
    ({ row }) => typeof row?.valor === "number" && row.estado === "confirmado",
  );
  return criteria;
}
export function reportAlternative(
  c: Catalog,
  site: string,
  moduleId: string,
  draft: Draft = blankDraft(),
) {
  const mall = surveyMall[site],
    key = `${mall}|${moduleId}`;
  const csv = rows(c, "gastos_prediccion").find(
    (r) => r.mall_id === mall && r.modulo_id === moduleId,
  );
  if (
    csv &&
    [
      "gasto_inicial",
      "gasto_mensual",
      "trafico_frente_diario",
      "conversion_pago",
      "dias_mes",
    ].some((k) => csv[k] !== null && csv[k] !== undefined)
  )
    draft = simpleExpenseDraft(
      c,
      mall,
      moduleId,
      draft,
      limaDate().slice(0, 7),
    );
  const location = locations(c, mall).find((l) => l.row.modulo_id === moduleId);
  if (!reportSites.includes(site) || !location)
    throw new Error("Alternativa fuera del informe.");
  const cost = resolveDraftExpenses(c, mall, moduleId, draft);
  let model: ExpenseProjection | null = null,
    error = "";
  if (draft.mode !== "earn")
    error =
      "Configura un escenario de ganancia en Predicción; una meta no es una proyección de ventas.";
  else
    try {
      model = prepareExpenseModel(c, mall, moduleId, draft);
    } catch (e) {
      error = (e as Error).message;
    }
  const observation =
    location.observation ??
    rows(c, "observacion_sedes").find(
      (r) => r.mall_id === mall && !r.modulo_id,
    );
  const validations = rows(c, "validaciones_documentales").filter(
    (r) => r.mall_id === mall || r.mall_id === "ALL",
  );
  const signature = JSON.stringify([
    draft,
    rows(c, "gastos_prediccion").filter(
      (r) => r.mall_id === mall && r.modulo_id === moduleId,
    ),
    location,
    observation,
    validations,
    rows(c, "tarifas_propuestas"),
  ]);
  const completeness = model?.netComplete && model.cashComplete;
  const first = model?.result.months[0],
    last = model?.result.months.at(-1);
  const viable = Boolean(
    completeness &&
    model &&
    model.result.investment > 0 &&
    model.result.roi !== null &&
    model.result.months.every((m) => m.net > 0) &&
    last &&
    last.accumulatedProfit > 0 &&
    model.result.payback !== null,
  );
  const risks = [
    ...validations.map((r) => `${r.campo}: ${r.accion}`),
    ...(observation?.limitaciones ? [String(observation.limitaciones)] : []),
    ...(!location.observation && observation
      ? [
          "Observación de sede sin módulo: confirmar su aplicación a esta alternativa.",
        ]
      : []),
    ...(location.provisional
      ? ["Área o dimensiones pendientes de validación."]
      : []),
    ...(!model?.capacityKnown
      ? [
          "Capacidad física no calculada: validar aforo, layout y atención antes de decidir.",
        ]
      : []),
    ...(!completeness
      ? ["Gastos, impuestos o depreciación pendientes de confirmación."]
      : []),
    "Cotización y tarifas sujetas a confirmación; los escenarios no son ventas observadas.",
  ];
  const csvUnchanged = Boolean(
    csv &&
    model &&
    csv.gasto_inicial === cost.initial.total &&
    csv.gasto_mensual === cost.monthly.total &&
    ["trafico_frente_diario", "conversion_pago", "dias_mes"].every(
      (k) => csv[k] === draft.values[k],
    ) &&
    model.p.growth === (csv.crecimiento_mensual ?? 0) &&
    model.p.months === (csv.horizonte_meses ?? 12) &&
    model.startMonth === (csv.mes_inicio ?? limaDate().slice(0, 7)) &&
    model.plans[0].name ===
      (csv.plan_referencia ?? c.tarifas_propuestas?.rows[0]?.plan) &&
    model.p.loan === 0 &&
    cost.depreciation ===
      (typeof csv.depreciacion_mensual_pen === "number"
        ? csv.depreciacion_mensual_pen
        : null),
  );
  return {
    site,
    mall,
    moduleId,
    key,
    draft,
    cost,
    location,
    observation,
    validations,
    signature,
    model,
    economicCompliance: economicCompliance(c, model),
    reviewFromCSV: {
      signature,
      operations: csvUnchanged && csv?.validacion_operativa_confirmada === true,
      documents:
        csvUnchanged && csv?.condiciones_comerciales_confirmadas === true,
    },
    error,
    viable,
    risks,
    study: studySummary(c, site),
    first,
    last,
    comparableKey: model
      ? `${model.p.months}|${model.startMonth}|${model.plans[0].name}|${model.price}`
      : null,
    margin:
      completeness && first ? profitMargin(first.net, first.revenue) : null,
  };
}
export type Alternative = ReturnType<typeof reportAlternative>;
export function strategicDecision(
  alternatives: Alternative[],
  settings: ReportSettings,
) {
  const error = criteriaError(settings.criteria),
    c = settings.criteria;
  const dataComplete =
    alternatives.length === reportSites.length &&
    new Set(alternatives.map((a) => a.site)).size === reportSites.length &&
    alternatives.every(
      (a) =>
        a.model?.netComplete &&
        a.model.cashComplete &&
        a.study.positive !== null &&
        a.model.result.roi !== null,
    );
  const sameBasis =
    dataComplete &&
    new Set(alternatives.map((a) => a.comparableKey)).size === 1;
  const candidates = alternatives
    .flatMap((a) => {
      const r = settings.reviews[a.key] ?? a.reviewFromCSV,
        validReview =
          r?.signature === a.signature && r.operations && r.documents;
      if (
        error ||
        !a.viable ||
        !validReview ||
        (a.economicCompliance.configured &&
          (a.economicCompliance.score !== 100 ||
            !a.economicCompliance.confirmed)) ||
        a.study.positive === null ||
        a.model?.result.roi == null ||
        a.study.positive < Number(c.minIntent)
      )
        return [];
      const economic = Math.max(
        0,
        Math.min(100, (a.model.result.roi / Number(c.roiTarget)) * 100),
      );
      const score =
        (a.study.positive * Number(c.commerce) +
          economic * Number(c.economics)) /
        (Number(c.commerce) + Number(c.economics));
      return [{ alternative: a, score, economic }];
    })
    .sort((a, b) => b.score - a.score);
  const tie =
    candidates.length > 2 &&
    Math.abs(candidates[1].score - candidates[2].score) < 1e-8;
  const pending =
    error ||
    (!dataComplete
      ? "Falta completar y confirmar los escenarios económicos y las encuestas de las seis sedes."
      : !sameBasis
        ? "Alinea horizonte, mes de inicio y paquete de referencia en Predicción para comparar las seis sedes."
        : alternatives.some((a) => {
              const r = settings.reviews[a.key] ?? a.reviewFromCSV;
              return (
                r?.signature !== a.signature || !r.operations || !r.documents
              );
            })
          ? "Falta confirmar las restricciones operativas y documentales de todas las alternativas seleccionadas."
          : candidates.length < 2
            ? "No hay dos sedes que cumplan todos los criterios de viabilidad y decisión."
            : tie
              ? "Hay empate en el corte de selección; valida un criterio adicional antes de recomendar dos sedes."
              : "");
  return {
    pending,
    dataComplete,
    sameBasis,
    candidates,
    recommended: pending ? [] : candidates.slice(0, 2),
  };
}
