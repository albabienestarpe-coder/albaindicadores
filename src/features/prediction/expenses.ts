import type { Catalog, Cell, Row } from "@/types/data";
import { rows } from "@/features/analysis/commercialData";
import type { Overrides, Parameter } from "./resolver";
export type ExpenseSetup = {
  initialMode: "auto" | "manual";
  monthlyMode: "auto" | "manual";
  values: Overrides;
  initialReviewed: boolean;
  monthlyReviewed: boolean;
  taxCoverage: "pending" | "included" | "not_applicable";
  referencePlan?: string;
  initialCurrency?: "PEN" | "USD";
  initialAmount?: number | null;
  exchangeRate?: import("@/services/exchangeRate").PeruExchangeRate;
  totalCoverageConfirmed?: boolean;
};
export const blankExpenses = (): ExpenseSetup => ({
  initialMode: "auto",
  monthlyMode: "auto",
  values: {},
  initialReviewed: false,
  monthlyReviewed: false,
  taxCoverage: "pending",
});
export const expenseRow = (c: Catalog, mall: string, moduleId: string) =>
  rows(c, "gastos_prediccion").find(
    (r) => r.mall_id === mall && r.modulo_id === moduleId,
  );
export function numeric(value: Cell | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
export type ExpensePart = { name: string; value: number };
export type ExpenseValue = {
  total: number | null;
  partial: number | null;
  status: "Parcial" | "Calculado" | "Personalizado" | "Documentado";
  missing: string[];
  parts: ExpensePart[];
  fixed: number | null;
  variable: number | null;
  cashAdjustment: number;
};
const source = "gastos_prediccion.csv";
export const componentLabels: Record<string, string> = {
  regla_pie: "Tratamiento del pie de ingreso",
  tipo_cambio: "Tipo de cambio PEN por USD",
  sillones: "Sillones",
  costo_sillon_usd: "Costo unitario del sillón (USD)",
  costo_sillones_usd: "Costo total de sillones (USD)",
  pie_ingreso_pen: "Pie de ingreso (PEN)",
  revision_pen: "Revisión del proyecto (PEN)",
  garantia_deposito_pen: "Depósito de garantía (PEN)",
  garantia_fianza_nominal_pen: "Cobertura nominal de la fianza (referencia)",
  reserva_meses: "Meses de reserva de capital",
  otros_gastos_iniciales_pen:
    "Otros gastos iniciales no incluidos en el parcial (PEN)",
  otros_gastos_mensuales_pen:
    "Otros gastos operativos mensuales no incluidos en el parcial (PEN)",
  renta_minima_pen: "Renta mínima (PEN)",
  renta_variable_pct: "Renta variable (%)",
  gasto_comun_pct: "Gastos comunes (%)",
  fondo_promocion_pct: "Fondo de promoción (%)",
  rentas_anuales: "Rentas anuales",
  incremento_anual_pct: "Incremento anual (%)",
  igv_pct: "IGV documentado (%)",
  modalidad_garantia: "Modalidad de garantía",
  regla_renta: "Regla de renta variable",
  base_cargos: "Base de gastos comunes y promoción",
  fianza_efectivo_pen: "Respaldo efectivo de la fianza (PEN)",
  fianza_costo_pen: "Costo de emisión de la fianza (PEN)",
  capital_trabajo_pen:
    "Capital de trabajo total (PEN), si reemplaza la reserva calculada",
  impuestos_iniciales_pen: "Impuestos iniciales adicionales no incluidos (PEN)",
  impuestos_mensuales_pen: "Impuestos mensuales adicionales no incluidos (PEN)",
  depreciacion_mensual_pen:
    "Depreciación mensual incluida en el gasto total (PEN)",
  ipc_pct: "Reajuste IPC por periodo contractual (%)",
};
export function expenseParameter(
  row: Row,
  setup: ExpenseSetup,
  key: string,
): Parameter {
  const custom = Object.hasOwn(setup.values, key),
    value = custom ? setup.values[key] : (row[key] ?? null);
  const options =
    key === "modalidad_garantia"
      ? ["deposito", "fianza"]
      : key === "regla_renta"
        ? ["maximo", "aditiva"]
        : key === "base_cargos"
          ? ["renta_minima", "renta_aplicada", "ventas"]
          : key === "regla_pie"
            ? ["anticipo", "derecho_ingreso"]
            : undefined;
  return {
    key,
    label: componentLabels[key] ?? key,
    value,
    unit: key.endsWith("_pct")
      ? "%"
      : key.endsWith("_usd")
        ? "USD"
        : key.endsWith("_pen")
          ? "PEN"
          : "",
    source: Object.hasOwn(row, key) ? source : "Dato adicional del escenario",
    column: Object.hasOwn(row, key) ? key : "No documentado en el CSV",
    location: `${row.mall_id} / ${row.modulo_id}`,
    status: custom
      ? "Personalizado"
      : value === null
        ? "Pendiente"
        : "Por confirmar",
    modified: custom,
    required: false,
    group: "Detalle de gastos",
    description:
      "Valor del componente; el total automático lo incorpora una sola vez. Los importes adicionales deben excluir conceptos ya contenidos en otros componentes.",
    options,
    min: 0,
    max:
      key.endsWith("_pct") && key !== "incremento_anual_pct" ? 100 : undefined,
    integer: ["sillones", "rentas_anuales"].includes(key),
    allowNA:
      (key.endsWith("_pen") && !Object.hasOwn(row, key)) ||
      key.startsWith("otros_gastos"),
  };
}
export function resolveExpenses(
  c: Catalog,
  mall: string,
  moduleId: string,
  setup: ExpenseSetup,
  revenue: number | null,
  months = 12,
) {
  const row = expenseRow(c, mall, moduleId);
  if (!row) {
    const pending: ExpenseValue = {
      total: null,
      partial: null,
      status: "Parcial",
      missing: ["No hay gastos documentados para esta ubicación."],
      parts: [],
      fixed: null,
      variable: null,
      cashAdjustment: 0,
    };
    const value: (key: string) => Cell = () => null;
    const monthlyAt: (
      sales: number | null,
      index?: number,
    ) => ExpenseValue = () => pending;
    return {
      row: {} as Row,
      value,
      monthly: pending,
      initial: pending,
      monthlyAt,
      depreciation: null,
      netComplete: false,
      setup,
      source,
      missing: pending.missing,
    };
  }
  const value = (key: string): Cell =>
    Object.hasOwn(setup.values, key) ? setup.values[key] : (row[key] ?? null);
  const n = (key: string) => numeric(value(key));
  const valid = (key: string) => {
    const v = n(key);
    return v !== null && v >= 0 ? v : null;
  };
  const condition = rows(c, "condiciones_comerciales").find(
    (r) => r.mall_id === mall && r.modulo_id === moduleId,
  );
  const ipcPeriod = String(condition?.ipc_periodo ?? "no_aplica"),
    ipcInterval =
      ipcPeriod === "trimestral"
        ? 3
        : ipcPeriod === "anual"
          ? 12
          : ipcPeriod === "mensual"
            ? 1
            : ipcPeriod === "no_aplica"
              ? null
              : undefined;
  const depreciation = valid("depreciacion_mensual_pen");
  const netComplete =
    setup.taxCoverage !== "pending" &&
    (depreciation !== null ||
      (setup.monthlyMode === "manual" &&
        setup.totalCoverageConfirmed === true)) &&
    setup.monthlyReviewed;
  function monthlyAt(sales: number | null, index = 0): ExpenseValue {
    const manual = setup.monthlyMode === "manual";
    const manualValue = valid("gasto_mensual");
    const documented = numeric(row!.gasto_mensual);
    if (
      manual ||
      (documented !== null &&
        !Object.keys(setup.values).some((k) => k !== "gasto_inicial"))
    ) {
      const total = manual ? manualValue : documented;
      return {
        total,
        partial: total,
        status: manual ? "Personalizado" : "Documentado",
        missing: total === null ? ["Gasto mensual total"] : [],
        parts:
          total === null
            ? []
            : [
                {
                  name: manual
                    ? "Total mensual personalizado"
                    : "Total mensual documentado",
                  value: total,
                },
              ],
        fixed: total,
        variable: total === null ? null : 0,
        cashAdjustment: 0,
      };
    }
    const missing: string[] = [];
    const need = (key: string) => {
      const v = valid(key);
      if (v === null) missing.push(componentLabels[key] ?? key);
      return v;
    };
    const min = need("renta_minima_pen"),
      rate = need("renta_variable_pct"),
      common = need("gasto_comun_pct"),
      promotion = need("fondo_promocion_pct"),
      annualRents = need("rentas_anuales"),
      annualGrowth = need("incremento_anual_pct"),
      other = need("otros_gastos_mensuales_pen"),
      taxes = need("impuestos_mensuales_pen");
    const dep = need("depreciacion_mensual_pen");
    if (
      annualRents !== null &&
      (annualRents < 12 || !Number.isInteger(annualRents))
    )
      missing.push(
        "Confirma una cantidad entera de al menos 12 rentas anuales o utiliza un total manual",
      );
    if (
      (rate !== null && rate > 100) ||
      (common !== null && common > 100) ||
      (promotion !== null && promotion > 100)
    )
      missing.push("Los porcentajes de cargos deben estar entre 0 y 100");
    const rule = String(value("regla_renta")),
      base = String(value("base_cargos"));
    if ((rate ?? 0) > 0 && !["maximo", "aditiva"].includes(rule))
      missing.push("Regla contractual de renta variable");
    if (
      (common ?? 0) + (promotion ?? 0) > 0 &&
      !["renta_minima", "renta_aplicada", "ventas"].includes(base)
    )
      missing.push("Base de cálculo de gastos comunes y promoción");
    if ((rate ?? 0) > 0 || base === "ventas")
      if (sales === null)
        missing.push(
          "Completa tráfico, conversión y días para calcular los cargos sobre ventas",
        );
    const originalPartial = numeric(row!.gasto_mensual_parcial_pen),
      originalRent = numeric(row!.renta_minima_pen);
    if (
      originalPartial !== null &&
      originalRent !== null &&
      Math.abs(originalPartial - originalRent) > 0.01
    )
      missing.push(
        "El parcial mensual incluye conceptos sin desglose; revisa su composición o usa un total manual",
      );
    const ipc = valid("ipc_pct");
    if (ipcInterval === undefined)
      missing.push("Confirma el periodo IPC del contrato");
    if (
      ipcInterval !== null &&
      ipcInterval !== undefined &&
      months > ipcInterval &&
      ipc === null
    )
      missing.push(`IPC por periodo ${ipcPeriod} (puede confirmarse 0 %)`);
    const factor =
      (1 + (annualGrowth ?? 0) / 100) ** Math.floor(index / 12) *
      (1 + (ipc ?? 0) / 100) **
        (ipcInterval ? Math.floor(index / ipcInterval) : 0);
    const minimum = min === null ? null : min * factor;
    const charges = (salesValue: number) => {
      const variable = (salesValue * (rate ?? 0)) / 100;
      const rent =
        rule === "aditiva"
          ? (minimum ?? 0) + variable
          : Math.max(minimum ?? 0, variable);
      const amountBase =
        base === "ventas"
          ? salesValue
          : base === "renta_aplicada"
            ? rent
            : (minimum ?? 0);
      const commonCost = (amountBase * (common ?? 0)) / 100,
        promoCost = (amountBase * (promotion ?? 0)) / 100,
        extra = ((minimum ?? 0) * Math.max(0, (annualRents ?? 12) - 12)) / 12;
      return { rent, commonCost, promoCost, extra };
    };
    const actual = charges(sales ?? 0),
      atZero = charges(0);
    const parts: ExpensePart[] = [];
    const rentKnown =
      rate === 0 || (sales !== null && ["maximo", "aditiva"].includes(rule));
    const baseKnown =
      ["renta_minima", "renta_aplicada", "ventas"].includes(base) &&
      (base === "renta_minima" ||
        (base === "renta_aplicada" && rentKnown) ||
        (base === "ventas" && sales !== null));
    if (min !== null)
      parts.push({
        name: rentKnown
          ? "Alquiler aplicable"
          : "Renta mínima documentada (parcial)",
        value: rentKnown ? actual.rent : (minimum ?? min),
      });
    if (common !== null && (common === 0 || baseKnown))
      parts.push({ name: "Gastos comunes", value: actual.commonCost });
    if (promotion !== null && (promotion === 0 || baseKnown))
      parts.push({ name: "Fondo de promoción", value: actual.promoCost });
    if (annualRents !== null)
      parts.push({
        name: "Provisión de rentas adicionales",
        value: actual.extra,
      });
    if (other !== null)
      parts.push({ name: "Otros gastos operativos", value: other });
    if (taxes !== null)
      parts.push({ name: "Impuestos adicionales estimados", value: taxes });
    if (dep !== null) parts.push({ name: "Depreciación", value: dep });
    if (!setup.monthlyReviewed)
      missing.push(
        "Revisar que los componentes no se duplican y contemplan todos los gastos mensuales",
      );
    if (setup.taxCoverage === "pending")
      missing.push("Confirmar impuestos incluidos o no aplicables");
    const fixed =
      min !== null &&
      common !== null &&
      promotion !== null &&
      annualRents !== null &&
      other !== null &&
      taxes !== null &&
      dep !== null &&
      (common + promotion === 0 ||
        ["renta_minima", "renta_aplicada", "ventas"].includes(base))
        ? atZero.rent +
          atZero.commonCost +
          atZero.promoCost +
          atZero.extra +
          other +
          taxes +
          dep
        : null;
    const subtotal = parts.length
      ? parts.reduce((s, p) => s + p.value, 0)
      : numeric(row!.gasto_mensual_parcial_pen);
    if (subtotal !== null && !Number.isFinite(subtotal))
      missing.push("Los gastos calculados están fuera de rango");
    const total = missing.length ? null : subtotal;
    const extraPayment =
      (index + 1) % 12 === 0
        ? (minimum ?? 0) * Math.max(0, (annualRents ?? 12) - 12)
        : 0;
    const entryCredit =
      setup.initialMode === "auto" && value("regla_pie") === "anticipo"
        ? Math.min(
            minimum ?? 0,
            Math.max(0, (valid("pie_ingreso_pen") ?? 0) - index * (min ?? 0)),
          )
        : 0;
    return {
      total,
      partial: subtotal !== null && Number.isFinite(subtotal) ? subtotal : null,
      status: total === null ? "Parcial" : "Calculado",
      missing,
      parts: parts.filter((p) => Number.isFinite(p.value)),
      fixed,
      variable:
        fixed !== null && subtotal !== null && Number.isFinite(subtotal)
          ? subtotal - fixed
          : null,
      cashAdjustment: actual.extra - extraPayment + entryCredit,
    };
  }
  const monthly = monthlyAt(revenue);
  const initialMissing: string[] = [];
  const initialParts: ExpensePart[] = [];
  let initial: ExpenseValue;
  if (setup.initialMode === "manual") {
    const total = valid("gasto_inicial");
    initial = {
      total,
      partial: total,
      status: "Personalizado",
      missing: total === null ? ["Gasto inicial total"] : [],
      parts:
        total === null
          ? []
          : [{ name: "Total inicial personalizado", value: total }],
      fixed: total,
      variable: 0,
      cashAdjustment: 0,
    };
  } else if (
    numeric(row.gasto_inicial) !== null &&
    Object.keys(setup.values).length === 0
  ) {
    const total = numeric(row.gasto_inicial)!;
    initial = {
      total,
      partial: total,
      status: "Documentado",
      missing: [],
      parts: [{ name: "Total inicial documentado", value: total }],
      fixed: total,
      variable: 0,
      cashAdjustment: 0,
    };
  } else {
    const need = (key: string) => {
      const v = valid(key);
      if (v === null) initialMissing.push(componentLabels[key] ?? key);
      return v;
    };
    const chairs = need("sillones"),
      unit = need("costo_sillon_usd");
    let dollars = valid("costo_sillones_usd");
    if (
      !Object.hasOwn(setup.values, "costo_sillones_usd") &&
      (Object.hasOwn(setup.values, "sillones") ||
        Object.hasOwn(setup.values, "costo_sillon_usd"))
    )
      dollars = chairs !== null && unit !== null ? chairs * unit : null;
    if (dollars === null) initialMissing.push("Costo total de sillones en USD");
    if (chairs !== null && (!Number.isInteger(chairs) || chairs < 1))
      initialMissing.push("Cantidad entera positiva de sillones");
    if (
      chairs !== null &&
      unit !== null &&
      dollars !== null &&
      Math.abs(chairs * unit - dollars) > 0.01
    )
      initialMissing.push(
        "El costo total USD no coincide con cantidad × costo unitario",
      );
    const fx = dollars === 0 ? 0 : need("tipo_cambio");
    if (dollars !== 0 && fx !== null && fx <= 0)
      initialMissing.push("Tipo de cambio positivo");
    if (dollars !== null && fx !== null && (fx > 0 || dollars === 0))
      initialParts.push({
        name: "Sillones convertidos a PEN",
        value: dollars * fx,
      });
    const pie = need("pie_ingreso_pen"),
      review = need("revision_pen");
    if (
      pie !== null &&
      pie > 0 &&
      !["anticipo", "derecho_ingreso"].includes(String(value("regla_pie")))
    )
      initialMissing.push(
        "Tratamiento del pie de ingreso: anticipo o derecho de ingreso",
      );
    if (pie !== null) initialParts.push({ name: "Pie de ingreso", value: pie });
    if (review !== null)
      initialParts.push({ name: "Revisión del proyecto", value: review });
    const partial = numeric(row.gasto_inicial_parcial_pen),
      oldPie = numeric(row.pie_ingreso_pen),
      oldReview = numeric(row.revision_pen);
    if (
      partial !== null &&
      oldPie !== null &&
      oldReview !== null &&
      Math.abs(partial - oldPie - oldReview) > 0.01
    )
      initialMissing.push(
        "El parcial inicial incluye conceptos sin desglose; revisa su composición o usa un total manual",
      );
    const guarantee = String(value("modalidad_garantia"));
    if (guarantee === "deposito") {
      const amount = need("garantia_deposito_pen");
      if (amount !== null)
        initialParts.push({
          name: "Depósito efectivo de garantía",
          value: amount,
        });
    } else if (guarantee === "fianza") {
      for (const [key, label] of [
        ["fianza_efectivo_pen", "Respaldo efectivo de la fianza"],
        ["fianza_costo_pen", "Emisión de la fianza"],
      ]) {
        const amount = need(key);
        if (amount !== null) initialParts.push({ name: label, value: amount });
      }
    } else initialMissing.push("Modalidad de garantía");
    let capital = valid("capital_trabajo_pen");
    if (capital === null) {
      const reserve = need("reserva_meses");
      if (reserve !== null && monthly.fixed !== null && depreciation !== null)
        capital = reserve * Math.max(0, monthly.fixed - depreciation);
      else
        initialMissing.push(
          "Capital de trabajo: completa el gasto fijo mensual y depreciación o ingresa el importe total de la reserva",
        );
    }
    if (capital !== null)
      initialParts.push({ name: "Capital de trabajo", value: capital });
    for (const [key, label] of [
      ["otros_gastos_iniciales_pen", "Otros gastos iniciales adicionales"],
      ["impuestos_iniciales_pen", "Impuestos iniciales adicionales"],
    ]) {
      const amount = need(key);
      if (amount !== null) initialParts.push({ name: label, value: amount });
    }
    if (!setup.initialReviewed)
      initialMissing.push(
        "Revisar composición del parcial inicial, tributos y tratamiento del pie de ingreso",
      );
    const subtotal = initialParts.length
      ? initialParts.reduce((s, p) => s + p.value, 0)
      : numeric(row.gasto_inicial_parcial_pen);
    if (subtotal !== null && !Number.isFinite(subtotal))
      initialMissing.push("La inversión calculada está fuera de rango");
    initial = {
      total: initialMissing.length ? null : subtotal,
      partial: subtotal !== null && Number.isFinite(subtotal) ? subtotal : null,
      status: initialMissing.length ? "Parcial" : "Calculado",
      missing: initialMissing,
      parts: initialParts.filter((p) => Number.isFinite(p.value)),
      fixed: subtotal !== null && Number.isFinite(subtotal) ? subtotal : null,
      variable: 0,
      cashAdjustment: 0,
    };
  }
  return {
    row,
    value,
    monthly,
    initial,
    monthlyAt,
    depreciation,
    netComplete,
    setup,
    source,
    missing: [...initial.missing, ...monthly.missing],
  };
}
export const coreExpenseFields = [
  {
    key: "trafico_frente_diario",
    label: "Tráfico diario frente al módulo",
    unit: "personas/día",
    min: 0,
  },
  {
    key: "conversion_pago",
    label: "Conversión de pago (%)",
    unit: "%",
    min: 0,
    max: 100,
  },
  {
    key: "dias_mes",
    label: "Días de atención al mes",
    unit: "días",
    min: 1,
    max: 31,
    integer: true,
  },
  {
    key: "crecimiento_mensual",
    label: "Crecimiento mensual (%)",
    unit: "%",
    min: -99,
    max: 100,
  },
  { key: "mes_inicio", label: "Mes de inicio", unit: "AAAA-MM" },
];
