import type { Catalog } from "../../types/data";
import { parseCsv } from "../../services/csv";
import { csvUrl } from "../../services/csv/paths";
const sources: Record<
  string,
  { path: string; required: string[]; numeric: string[]; key?: string[] }
> = {
  centros_comerciales: {
    path: "analysis",
    required: [
      "mall_id",
      "ciudad",
      "centro_comercial",
      "visitas_reportadas",
      "periodo",
      "gla_m2",
    ],
    numeric: ["visitas_reportadas", "gla_m2"],
    key: ["mall_id"],
  },
  ubicaciones_comerciales: {
    path: "analysis",
    required: [
      "mall_id",
      "modulo_id",
      "area_propuesta_m2",
      "area_observada_m2",
      "largo_m",
      "ancho_m",
      "nivel",
    ],
    numeric: [
      "area_propuesta_m2",
      "area_observada_m2",
      "largo_m",
      "ancho_m",
      "nivel",
    ],
    key: ["mall_id", "modulo_id"],
  },
  observacion_sedes: {
    path: "analysis",
    required: [
      "mall_id",
      "modulo_id",
      "visibilidad",
      "acceso",
      "circulacion",
      "iluminacion",
      "ventilacion",
      "comodidad",
      "sillones_estimados",
      "limitaciones",
    ],
    numeric: ["sillones_estimados"],
    key: ["mall_id", "modulo_id"],
  },
  horarios_afluencia: {
    path: "analysis",
    required: ["mall_id", "inicio", "fin", "nota"],
    numeric: [],
  },
  competencia: {
    path: "analysis",
    required: [
      "mall_id",
      "competidor",
      "puntos_observados",
      "sillones_observados",
      "precio_pen",
      "duracion_min",
      "proximidad",
      "nota",
    ],
    numeric: [
      "puntos_observados",
      "sillones_observados",
      "precio_pen",
      "duracion_min",
    ],
  },
  hipotesis_comerciales: {
    path: "analysis",
    required: [
      "hipotesis_id",
      "hipotesis",
      "evidencia_requerida",
      "fuente",
      "estado",
    ],
    numeric: [],
    key: ["hipotesis_id"],
  },
  validaciones_documentales: {
    path: "analysis",
    required: [
      "mall_id",
      "campo",
      "valor_fuente_1",
      "valor_fuente_2",
      "accion",
    ],
    numeric: [],
  },
  condiciones_comerciales: {
    path: "prediction",
    required: [
      "mall_id",
      "modulo_id",
      "renta_minima_pen",
      "renta_variable_pct",
      "gasto_comun_pct",
      "fondo_promocion_pct",
      "rentas_anuales",
      "incremento_anual_pct",
      "ipc_periodo",
      "contrato_anios",
      "pie_ingreso_meses",
      "garantia_fianza_meses",
      "garantia_deposito_meses",
      "revision_pen",
      "vigencia_dias",
      "incluye_igv",
      "estado",
    ],
    numeric: [
      "renta_minima_pen",
      "renta_variable_pct",
      "gasto_comun_pct",
      "fondo_promocion_pct",
      "rentas_anuales",
      "incremento_anual_pct",
      "contrato_anios",
      "pie_ingreso_meses",
      "garantia_fianza_meses",
      "garantia_deposito_meses",
      "revision_pen",
      "vigencia_dias",
    ],
    key: ["mall_id", "modulo_id"],
  },
  tarifas_propuestas: {
    path: "prediction",
    required: ["plan", "precio_pen", "duracion_min", "estado", "fuente"],
    numeric: ["precio_pen", "duracion_min"],
    key: ["plan"],
  },
};
export async function loadCommercial(prediction = false): Promise<Catalog> {
  const definitions = {
    ...sources,
    ...(prediction
      ? {
          parametros_inversion: {
            path: "prediction",
            required: ["parametro", "valor", "unidad", "estado", "fuente"],
            numeric: ["valor"],
            key: ["parametro"],
          },
          entradas_simulador: {
            path: "prediction",
            required: ["campo", "unidad", "valor", "estado"],
            numeric: [],
            key: ["campo"],
          },
          gastos_prediccion: {
            path: "prediction",
            required: [
              "mall_id",
              "modulo_id",
              "gasto_inicial",
              "gasto_mensual",
              "gasto_inicial_parcial_pen",
              "gasto_mensual_parcial_pen",
              "sillones",
              "costo_sillon_usd",
              "costo_sillones_usd",
              "tipo_cambio",
              "pie_ingreso_pen",
              "revision_pen",
              "garantia_fianza_nominal_pen",
              "garantia_deposito_pen",
              "modalidad_garantia",
              "renta_minima_pen",
              "renta_variable_pct",
              "gasto_comun_pct",
              "fondo_promocion_pct",
              "rentas_anuales",
              "incremento_anual_pct",
              "reserva_meses",
              "otros_gastos_iniciales_pen",
              "otros_gastos_mensuales_pen",
              "igv_pct",
              "regla_renta",
              "estado",
              "fuente",
            ],
            numeric: [
              "gasto_inicial",
              "gasto_mensual",
              "trafico_frente_diario",
              "conversion_pago",
              "dias_mes",
              "crecimiento_mensual",
              "horizonte_meses",
              "depreciacion_mensual_pen",
              "gasto_inicial_parcial_pen",
              "gasto_mensual_parcial_pen",
              "sillones",
              "costo_sillon_usd",
              "costo_sillones_usd",
              "tipo_cambio",
              "pie_ingreso_pen",
              "revision_pen",
              "garantia_fianza_nominal_pen",
              "garantia_deposito_pen",
              "renta_minima_pen",
              "renta_variable_pct",
              "gasto_comun_pct",
              "fondo_promocion_pct",
              "rentas_anuales",
              "incremento_anual_pct",
              "reserva_meses",
              "otros_gastos_iniciales_pen",
              "otros_gastos_mensuales_pen",
              "igv_pct",
            ],
            key: ["mall_id", "modulo_id"],
          },
        }
      : {}),
  };
  const entries = await Promise.all(
    Object.entries(definitions).map(async ([id, schema]) => {
      const response = await fetch(csvUrl(`${schema.path}/${id}.csv`), {
        cache: "no-store",
      });
      if (id === "gastos_prediccion" && response.status === 404)
        return [
          id,
          {
            id,
            version: "No disponible",
            mode: "real" as const,
            source: `${id}.csv no disponible`,
            rows: [],
          },
        ] as const;
      if (!response.ok)
        throw new Error(`No pudimos leer ${id} (${response.status}).`);
      const rows = parseCsv(await response.text(), schema.required);
      const seen = new Set<string>();
      rows.forEach((row) => {
        for (const field of schema.numeric) {
          const v = row[field];
          if (
            v !== null &&
            v !== undefined &&
            (typeof v !== "number" ||
              !Number.isFinite(v) ||
              (field !== "nivel" && field !== "crecimiento_mensual" && v < 0))
          )
            throw new Error(`${id}: valor inválido en ${field}.`);
        }
        if (schema.key) {
          if (
            schema.key.some(
              (k) =>
                !row[k] && !(id === "observacion_sedes" && k === "modulo_id"),
            )
          )
            throw new Error(`${id}: identificador vacío.`);
          const scoped =
            id === "entradas_simulador" || id === "parametros_inversion";
          const key = [
            ...schema.key.map((k) => row[k]),
            ...(scoped
              ? [row.mall_id ?? "", row.modulo_id ?? "", row.ciudad ?? ""]
              : []),
          ].join("|");
          if (seen.has(key)) throw new Error(`${id}: clave duplicada ${key}.`);
          seen.add(key);
        }
        if (id === "horarios_afluencia")
          for (const k of ["inicio", "fin"])
            if (
              row[k] !== null &&
              !/^([01]\d|2[0-3]):[0-5]\d$/.test(String(row[k]))
            )
              throw new Error(`${id}: hora inválida.`);
        if (id === "gastos_prediccion") {
          if (
            typeof row.conversion_pago === "number" &&
            row.conversion_pago > 100
          )
            throw new Error(`${id}: conversion_pago debe estar entre 0 y 100.`);
          if (
            typeof row.dias_mes === "number" &&
            (!Number.isInteger(row.dias_mes) ||
              row.dias_mes < 1 ||
              row.dias_mes > 31)
          )
            throw new Error(`${id}: dias_mes debe ser entero entre 1 y 31.`);
          if (
            typeof row.crecimiento_mensual === "number" &&
            (row.crecimiento_mensual <= -100 || row.crecimiento_mensual > 100)
          )
            throw new Error(`${id}: crecimiento_mensual fuera de rango.`);
          if (
            typeof row.horizonte_meses === "number" &&
            ![1, 2, 3, 6, 12, 24].includes(row.horizonte_meses)
          )
            throw new Error(`${id}: horizonte_meses no permitido.`);
          if (
            row.mes_inicio != null &&
            !/^\d{4}-(0[1-9]|1[0-2])$/.test(String(row.mes_inicio))
          )
            throw new Error(`${id}: mes_inicio debe usar AAAA-MM.`);
          for (const field of [
            "gastos_completos_confirmados",
            "validacion_operativa_confirmada",
            "condiciones_comerciales_confirmadas",
          ])
            if (row[field] != null && typeof row[field] !== "boolean")
              throw new Error(`${id}: ${field} debe ser true o false.`);
        }
      });
      return [
        id,
        {
          id,
          version: "CSV dinámico",
          mode: "real" as const,
          source: `${id}.csv`,
          rows,
        },
      ] as const;
    }),
  );
  const catalog: Catalog = Object.fromEntries(entries);
  const malls = new Set(catalog.centros_comerciales.rows.map((r) => r.mall_id));
  const modules = new Set(
    catalog.ubicaciones_comerciales.rows.map(
      (r) => `${r.mall_id}|${r.modulo_id}`,
    ),
  );
  for (const dataset of Object.values(catalog))
    for (const row of dataset.rows) {
      if (row.mall_id && row.mall_id !== "ALL" && !malls.has(row.mall_id))
        throw new Error(`${dataset.id}: centro desconocido ${row.mall_id}.`);
      if (row.modulo_id && !modules.has(`${row.mall_id}|${row.modulo_id}`))
        throw new Error(`${dataset.id}: módulo sin correspondencia.`);
      if (
        dataset.id === "gastos_prediccion" &&
        row.plan_referencia != null &&
        !catalog.tarifas_propuestas.rows.some(
          (p) => p.plan === row.plan_referencia,
        )
      )
        throw new Error(
          "gastos_prediccion: plan_referencia no existe en tarifas_propuestas.csv.",
        );
    }
  return catalog;
}
