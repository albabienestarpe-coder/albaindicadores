export const privateDatasets = new Set([
  "centros_comerciales",
  "ubicaciones_comerciales",
  "observacion_sedes",
  "horarios_afluencia",
  "competencia",
  "hipotesis_comerciales",
  "validaciones_documentales",
  "condiciones_comerciales",
  "tarifas_propuestas",
  "parametros_inversion",
  "entradas_simulador",
  "parametros_regionales",
  "sensibilidad_precios",
  "modelos_predictivos",
]);
export function csvUrl(path: string) {
  const id =
    path
      .split("/")
      .at(-1)
      ?.replace(/\.csv$/, "") ?? "";
  return privateDatasets.has(id) ? `/api/data/${path}` : `/data/${path}`;
}
