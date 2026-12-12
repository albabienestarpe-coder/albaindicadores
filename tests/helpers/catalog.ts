import { readFileSync } from "node:fs";
export function fixtureCsv(url: string) {
  const path = url.split("?")[0];
  if (path === "/data/prediction/gastos_prediccion.csv")
    return readFileSync(
      "data/imports/prediction/gastos_prediccion_plantilla.csv",
      "utf8",
    );
  return readFileSync(
    path.startsWith("/api/data/")
      ? `data/private/${path.slice(10)}`
      : `public${path}`,
    "utf8",
  );
}
export const scenarioValues = {
  tipo_cambio: 3.7,
  trafico_frente_diario: 500,
  conversion_pago: 10,
  sillones: 7,
  horas_dia: 8,
  dias_mes: 30,
  limpieza_min: 3,
  personal_mensual: 2000,
  energia_agua: 200,
  mantenimiento: 100,
  marketing: 100,
  seguros_otros: 0,
  costo_variable_sesion: 1,
  comision_pago: 2,
  importacion_transporte: 1000,
  acondicionamiento: 5000,
  otros_capex: 0,
  capital_trabajo: 0,
  vida_util_meses: 60,
  tasa_impuesto: 20,
  igv: 18,
  intereses_mensuales: 0,
  crecimiento_mensual: 0,
  participacion_calma: 100,
  participacion_conexion: 0,
  participacion_alba: 0,
  regla_renta: "maximo",
  modalidad_garantia: "deposito",
  mes_inicio: "2026-12",
  tributos_importacion: 0,
  limpieza_mensual: 100,
  otros_gastos: 0,
  base_cargos: "renta_minima",
  precios_igv: "incluido",
  ipc_pct: 0,
  tratamiento_igv: "credito_mismo_mes",
  regla_pie: "anticipo",
  disponibilidad: 100,
  meta_utilidad: 5000,
};
