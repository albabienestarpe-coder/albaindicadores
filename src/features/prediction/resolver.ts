import type { Catalog, Cell } from "@/types/data";
import { rows, surveyMall } from "@/features/analysis/commercialData";
import { humanize } from "@/features/analysis/data";
import { parameterDocument, scopedDefinitions } from "./parameterSources";
export type Parameter = {
  key: string;
  label: string;
  value: Cell;
  unit: string;
  source: string;
  column: string;
  location: string;
  status: string;
  modified: boolean;
  required: boolean;
  group: string;
  description: string;
  options?: string[];
  min?: number;
  max?: number;
  integer?: boolean;
  allowNA?: boolean;
};
export type Overrides = Record<string, Cell>;
export type Draft = {
  expenses?: import("./expenses").ExpenseSetup;
  values: Overrides;
  confirmed: boolean;
  mode: "earn" | "target";
  months: number;
};
export const blankDraft = (): Draft => ({
  values: {},
  confirmed: false,
  mode: "earn",
  months: 12,
});
const specification: Record<string, Partial<Parameter>> = {
  tipo_cambio: {
    label: "Tipo de cambio: soles por dólar",
    group: "Inversión adicional",
    min: 0.00001,
  },
  trafico_frente_diario: {
    label: "Personas que pasan frente al módulo cada día",
    group: "Demanda estimada",
    min: 0,
  },
  conversion_pago: {
    label: "De cada 100 personas, ¿cuántas comprarían?",
    group: "Demanda estimada",
    min: 0,
    max: 100,
  },
  sillones: {
    label: "Cantidad de sillones",
    group: "Configuración de sillones",
    min: 1,
    integer: true,
  },
  horas_dia: {
    label: "Horas de atención al día",
    group: "Operación",
    min: 0.01,
    max: 24,
  },
  dias_mes: {
    label: "Días de atención al mes",
    group: "Operación",
    min: 1,
    max: 31,
    integer: true,
  },
  limpieza_min: {
    label: "Preparación entre sesiones (minutos)",
    group: "Operación",
    min: 0,
  },
  personal_mensual: {
    label: "Personal y cargas laborales al mes",
    group: "Gastos operativos",
    allowNA: true,
  },
  energia_agua: {
    label: "Electricidad, agua e internet al mes",
    group: "Gastos operativos",
    allowNA: true,
  },
  mantenimiento: {
    label: "Mantenimiento mensual",
    group: "Gastos operativos",
    allowNA: true,
  },
  marketing: {
    label: "Publicidad mensual",
    group: "Gastos operativos",
    allowNA: true,
  },
  seguros_otros: {
    label: "Seguros mensuales",
    group: "Gastos operativos",
    allowNA: true,
  },
  costo_variable_sesion: {
    label: "Consumibles por sesión",
    group: "Gastos operativos",
    allowNA: true,
  },
  comision_pago: {
    label: "Comisión sobre ventas (%)",
    group: "Gastos operativos",
    min: 0,
    max: 100,
    allowNA: true,
  },
  importacion_transporte: {
    label: "Transporte e importación (sin tributos)",
    group: "Inversión adicional",
    allowNA: true,
  },
  acondicionamiento: {
    label: "Acondicionamiento e instalación",
    group: "Inversión adicional",
    allowNA: true,
  },
  otros_capex: {
    label: "Equipamiento adicional y otros desembolsos",
    group: "Inversión adicional",
    allowNA: true,
  },
  capital_trabajo: {
    label: "Capital de trabajo adicional a la reserva calculada",
    group: "Inversión adicional",
    allowNA: true,
  },
  vida_util_meses: {
    label: "Vida útil de activos (meses)",
    group: "Parámetros financieros",
    min: 1,
    integer: true,
  },
  tasa_impuesto: {
    label: "Impuesto sobre utilidad (%)",
    group: "Parámetros financieros",
    min: 0,
    max: 100,
    allowNA: true,
  },
  igv: {
    label: "IGV aplicable (%)",
    group: "Parámetros financieros",
    min: 0,
    max: 100,
    allowNA: true,
  },
  intereses_mensuales: {
    label: "Intereses mensuales adicionales (sin préstamo simulado)",
    group: "Parámetros financieros",
    allowNA: true,
  },
  crecimiento_mensual: {
    label: "Crecimiento mensual de la demanda (%)",
    group: "Demanda estimada",
    min: -99,
    max: 100,
  },
  regla_renta: {
    label: "¿Cómo se aplica la renta variable?",
    group: "Condiciones comerciales",
    options: ["maximo", "aditiva"],
  },
  modalidad_garantia: {
    label: "Modalidad de garantía",
    group: "Condiciones comerciales",
    options: ["fianza", "deposito"],
  },
  mes_inicio: { label: "Mes de inicio de la proyección", group: "Operación" },
  meta_recuperacion: {
    label: "Meta de recuperación en meses (opcional)",
    group: "Parámetros financieros",
    required: false,
    min: 1,
  },
};
const extra: Partial<Parameter>[] = [
  {
    key: "tratamiento_igv",
    label: "IGV de los cargos comerciales",
    group: "Parámetros financieros",
    options: ["costo_no_recuperable", "credito_mismo_mes"],
  },
  {
    key: "regla_pie",
    label: "El pie de ingreso corresponde a…",
    group: "Condiciones comerciales",
    options: ["anticipo", "derecho_ingreso"],
  },
  {
    key: "tributos_importacion",
    label: "Nacionalización y tributos de importación",
    unit: "PEN",
    group: "Inversión adicional",
    allowNA: true,
  },
  {
    key: "limpieza_mensual",
    label: "Limpieza mensual (sin consumibles por sesión)",
    unit: "PEN",
    group: "Gastos operativos",
    allowNA: true,
  },
  {
    key: "otros_gastos",
    label: "Otros gastos mensuales",
    unit: "PEN",
    group: "Gastos operativos",
    allowNA: true,
  },
  {
    key: "base_cargos",
    label: "Base de gastos comunes y promoción",
    group: "Condiciones comerciales",
    options: ["renta_minima", "renta_aplicada", "ventas"],
  },
  {
    key: "precios_igv",
    label: "Tratamiento de IGV en los precios de paquetes",
    group: "Parámetros financieros",
    options: ["incluido", "excluido"],
  },
  {
    key: "ipc_pct",
    label: "Reajuste IPC por periodo contractual (%)",
    unit: "%",
    group: "Condiciones comerciales",
  },
  {
    key: "fianza_costo",
    label: "Costo inicial de emisión de la fianza",
    unit: "PEN",
    group: "Inversión adicional",
    allowNA: true,
  },
  {
    key: "fianza_respaldo",
    label: "Respaldo en efectivo requerido para la fianza",
    unit: "PEN",
    group: "Inversión adicional",
    allowNA: true,
  },
  {
    key: "tasa_descuento",
    label: "Rentabilidad anual exigida para VAN (opcional)",
    unit: "%",
    group: "Parámetros financieros",
    required: false,
  },
  {
    key: "prestamo",
    label: "Préstamo recibido (opcional)",
    unit: "PEN",
    group: "Parámetros financieros",
    required: false,
  },
  {
    key: "interes_anual",
    label: "Interés nominal anual del préstamo",
    unit: "%",
    group: "Parámetros financieros",
  },
  {
    key: "plazo_prestamo",
    label: "Plazo del préstamo",
    unit: "meses",
    group: "Parámetros financieros",
    min: 1,
    integer: true,
  },
  {
    key: "meta_utilidad",
    label: "Ganancia neta mensual que deseas obtener",
    unit: "PEN",
    group: "Tu objetivo",
  },
  {
    key: "disponibilidad",
    label: "Disponibilidad de los sillones (%)",
    unit: "%",
    group: "Operación",
    min: 0,
    max: 100,
  },
  {
    key: "elasticidad",
    label: "Sensibilidad al precio (opcional, −5 a 0)",
    unit: "coef.",
    group: "Supuestos de demanda",
    required: false,
    min: -5,
    max: 0,
  },
  {
    key: "escenario_pct",
    label: "Demanda del escenario respecto a la base (opcional)",
    unit: "%",
    group: "Configuración de escenarios",
    required: false,
  },
];
function normalized(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, "_");
}
export function resolveParameters(
  c: Catalog,
  mall: string,
  module: string,
  overrides: Overrides = {},
  mode: "earn" | "target" = "earn",
): Parameter[] {
  const result: Parameter[] = [];
  const add = (p: Partial<Parameter> & { key: string }) => {
    const custom = Object.hasOwn(overrides, p.key);
    result.push({
      value: null,
      unit: "",
      source: "Configuración del simulador",
      column: "No disponible en CSV",
      location: `${mall} / ${module}`,
      status: "Pendiente",
      modified: custom,
      required: true,
      group: "Otros parámetros",
      description:
        "Completa un valor para este escenario. No modifica los archivos originales.",
      min: 0,
      ...p,
      label: p.label ?? humanize(p.key),
      ...(custom ? { value: overrides[p.key], status: "Personalizado" } : {}),
    });
  };
  const inputScoped = scopedDefinitions(
    c,
    "entradas_simulador",
    "campo",
    mall,
    module,
  );
  const inputDefinitions = [
    ...new Set(rows(c, "entradas_simulador").map((r) => String(r.campo))),
  ].map(
    (key) =>
      inputScoped.find((r) => r.campo === key) ?? {
        campo: key,
        valor: null,
        estado: "pendiente",
        unidad:
          rows(c, "entradas_simulador").find((r) => r.campo === key)?.unidad ??
          "",
      },
  );
  for (const r of inputDefinitions) {
    const key = String(r.campo);
    if (key.startsWith("participacion_")) continue;
    add({
      key,
      label: typeof r.descripcion === "string" ? r.descripcion : undefined,
      value: r.valor,
      unit: String(r.unidad),
      source: "entradas_simulador.csv",
      column: "valor",
      status: r.valor == null ? "Pendiente" : String(r.estado),
      required: r.requerido === false || r.estado === "opcional" ? false : true,
      description: String(
        r.descripcion ?? "Valor del escenario; confirma su unidad.",
      ),
      min: typeof r.minimo === "number" ? r.minimo : 0,
      max: typeof r.maximo === "number" ? r.maximo : undefined,
      ...specification[key],
    });
  }
  const investmentScoped = scopedDefinitions(
    c,
    "parametros_inversion",
    "parametro",
    mall,
    module,
  );
  const investment = [
    ...new Set(rows(c, "parametros_inversion").map((r) => String(r.parametro))),
  ].map(
    (key) =>
      investmentScoped.find((r) => r.parametro === key) ?? {
        parametro: key,
        valor: null,
        estado: "pendiente",
        unidad:
          rows(c, "parametros_inversion").find((r) => r.parametro === key)
            ?.unidad ?? "",
      },
  );
  for (const r of investment)
    add({
      key: `investment:${r.parametro}`,
      label: humanize(String(r.parametro)),
      value: r.valor,
      unit: String(r.unidad),
      source: "parametros_inversion.csv",
      column: `valor (${r.parametro})`,
      status: String(r.estado),
      group: "Inversión",
      required: ["costo_sillon", "reserva_costos_fijos"].includes(
        String(r.parametro),
      ),
    });
  const condition = rows(c, "condiciones_comerciales").find(
    (r) => r.mall_id === mall && r.modulo_id === module,
  );
  if (condition)
    for (const [key, value] of Object.entries(condition)) {
      if (["mall_id", "modulo_id", "pagina_propuesta", "estado"].includes(key))
        continue;
      add({
        key: `commercial:${key}`,
        label: humanize(key),
        value,
        unit: key.includes("pct") ? "%" : key.endsWith("pen") ? "PEN" : "",
        source: "condiciones_comerciales.csv",
        column: key,
        status: "Por confirmar",
        required: typeof value !== "string",
        group: "Condiciones comerciales",
      });
    }
  for (const r of rows(c, "tarifas_propuestas")) {
    const plan = String(r.plan),
      shareKey = `participacion_${normalized(plan)}`,
      entry = inputDefinitions.find((v) => v.campo === shareKey);
    add({
      key: shareKey,
      label: `Ventas esperadas del paquete ${plan}`,
      value: entry?.valor ?? null,
      unit: "%",
      source: "entradas_simulador.csv",
      column: `valor (${shareKey})`,
      status: entry?.valor == null ? "Pendiente" : "Estimado",
      group: "Demanda estimada",
      max: 100,
    });
    add({
      key: `price:${plan}`,
      label: `Precio de ${plan}`,
      value: r.precio_pen,
      unit: "PEN",
      source: "tarifas_propuestas.csv",
      column: "precio_pen",
      status: String(r.estado),
      group: "Precios y paquetes",
      min: 0.00001,
    });
    add({
      key: `duration:${plan}`,
      label: `Minutos de ${plan}`,
      value: r.duracion_min,
      unit: "min",
      source: "tarifas_propuestas.csv",
      column: "duracion_min",
      status: String(r.estado),
      group: "Precios y paquetes",
      min: 0.00001,
    });
  }
  for (const p of extra)
    if (!result.some((r) => r.key === p.key))
      add(p as Partial<Parameter> & { key: string });
  // Resolve every input, including additional financial fields, before marking
  // it pending. Explicit user edits (including clearing a value) always win.
  for (const p of result)
    if (!p.modified) {
      const documented = parameterDocument(c, p.key, mall, module);
      if (documented)
        Object.assign(p, { ...documented, unit: documented.unit ?? p.unit });
    }
  const shares = result.filter((p) => p.key.startsWith("participacion_"));
  if (
    shares.length &&
    shares.every((p) => !p.modified && (p.value === null || p.value === ""))
  ) {
    const site =
      Object.entries(surveyMall).find(([, id]) => id === mall)?.[0] ??
      String(
        rows(c, "centros_comerciales").find((r) => r.mall_id === mall)
          ?.ciudad ?? "",
      );
    const mix = surveyMix(c, site, result);
    if (mix)
      for (const p of shares)
        Object.assign(p, {
          value: mix[p.key],
          source: "preferencias_paquetes.csv",
          column: "conteo, base, precio, duracion",
          status: "Estimado",
          description:
            "Distribución normalizada entre paquetes con precio y duración idénticos. Referencia de encuestas para este escenario; no son ventas reales.",
        });
  }
  const get = (k: string) => result.find((p) => p.key === k)?.value;
  for (const p of result) {
    if (p.key === "conversion_pago" || p.key === "crecimiento_mensual")
      p.required = mode === "earn";
    if (p.key === "meta_utilidad") p.required = mode === "target";
    if (p.key === "tipo_cambio")
      p.required =
        investment.find((r) => r.parametro === "costo_sillon")?.unidad ===
        "USD";
    if (p.key === "fianza_costo" || p.key === "fianza_respaldo")
      p.required = get("modalidad_garantia") === "fianza";
    if (p.key === "ipc_pct")
      p.required =
        !!get("commercial:ipc_periodo") &&
        get("commercial:ipc_periodo") !== "no_aplica";
    if (p.key === "interes_anual" || p.key === "plazo_prestamo")
      p.required =
        typeof get("prestamo") === "number" && Number(get("prestamo")) > 0;
  }
  return result;
}
export function parameterProgress(parameters: Parameter[]) {
  const required = parameters.filter((p) => p.required);
  const pending = required.filter((p) => parameterError(p) !== null);
  const completed = parameters.filter(
    (p) => parameterError(p) === null && p.value !== null && p.value !== "",
  );
  return {
    pending,
    required: required.length,
    completedRequired: required.length - pending.length,
    preloaded: completed.filter((p) => !p.modified),
    personalized: completed.filter((p) => p.modified),
    invalidOptional: parameters.filter(
      (p) => !p.required && parameterError(p) !== null,
    ),
  };
}
export function parameterError(p: Parameter): string | null {
  if (p.value === null || p.value === "")
    return p.required ? "Falta completar" : null;
  if (p.options)
    return p.options.includes(String(p.value))
      ? null
      : "Selecciona una opción válida";
  if (p.key === "mes_inicio")
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(String(p.value))
      ? null
      : "Usa AAAA-MM";
  if (typeof p.value === "string" && p.key.startsWith("commercial:"))
    return null;
  if (typeof p.value !== "number" || !Number.isFinite(p.value))
    return "Ingresa un número válido";
  if (p.min !== undefined && p.value < p.min) return `Mínimo: ${p.min}`;
  if (p.max !== undefined && p.value > p.max) return `Máximo: ${p.max}`;
  if (p.integer && !Number.isInteger(p.value)) return "Usa una cantidad entera";
  return null;
}
export function packageKey(plan: Cell) {
  return `participacion_${normalized(String(plan))}`;
}
export function parameterState(p: Parameter) {
  if (p.value === null || p.value === "") return "Pendiente";
  if (p.modified) return "Personalizado";
  if (/confirmar|pendiente|cotizacion/i.test(p.status)) return "Por confirmar";
  if (/estimad|hipotesis|planificad|recomendad/i.test(p.status))
    return "Estimado";
  if (p.status === "Calculado") return "Calculado";
  return "Documentado";
}
export function surveyMix(c: Catalog, site: string, parameters: Parameter[]) {
  const packages = rows(c, "tarifas_propuestas");
  const preferences = rows(c, "preferencias_paquetes").filter(
    (r) => r.ciudad === site,
  );
  const read = (k: string) => parameters.find((p) => p.key === k)?.value;
  const matches = packages.map((p) =>
    preferences.filter(
      (r) =>
        r.precio === read(`price:${p.plan}`) &&
        r.duracion === read(`duration:${p.plan}`),
    ),
  );
  const combinations = packages.map((p) =>
    JSON.stringify([read(`price:${p.plan}`), read(`duration:${p.plan}`)]),
  );
  const bases = new Set(matches.flat().map((r) => r.base));
  if (
    !packages.length ||
    new Set(combinations).size !== packages.length ||
    matches.some((m) => !m.length) ||
    bases.size !== 1 ||
    typeof matches[0]?.[0]?.base !== "number" ||
    matches[0][0].base <= 0
  )
    return null;
  const counts = matches.map((m) =>
      m.reduce((s, r) => s + Number(r.conteo), 0),
    ),
    total = counts.reduce((a, b) => a + b, 0);
  return total > 0
    ? Object.fromEntries(
        packages.map((p, i) => [packageKey(p.plan), (counts[i] / total) * 100]),
      )
    : null;
}
export function locationContext(c: Catalog, mall: string, module: string) {
  return {
    mall: rows(c, "centros_comerciales").find((r) => r.mall_id === mall),
    location: rows(c, "ubicaciones_comerciales").find(
      (r) => r.mall_id === mall && r.modulo_id === module,
    ),
    observation: rows(c, "observacion_sedes").find(
      (r) => r.mall_id === mall && r.modulo_id === module,
    ),
    warnings: rows(c, "validaciones_documentales").filter(
      (r) => r.mall_id === mall || r.mall_id === "ALL",
    ),
    hours: rows(c, "horarios_afluencia").filter((r) => r.mall_id === mall),
  };
}
