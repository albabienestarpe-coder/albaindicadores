import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
const output = path.resolve("data/imports/prediction");
fs.mkdirSync(output, { recursive: true });
function saveTemplate(name, text) {
  try {
    fs.writeFileSync(path.join(output, name), text, {
      encoding: "utf8",
      flag: "wx",
    });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
    console.log(`Se conserva la plantilla existente: ${name}`);
  }
}
const costs = Papa.parse(
  fs.readFileSync("public/data/prediction/gastos_prediccion.csv", "utf8"),
  { header: true, skipEmptyLines: true },
);
const extra = [
  "trafico_frente_diario",
  "conversion_pago",
  "dias_mes",
  "plan_referencia",
  "crecimiento_mensual",
  "mes_inicio",
  "horizonte_meses",
  "gastos_completos_confirmados",
  "depreciacion_mensual_pen",
  "validacion_operativa_confirmada",
  "condiciones_comerciales_confirmadas",
];
const fields = [...new Set([...costs.meta.fields, ...extra])];
saveTemplate(
  "gastos_prediccion_plantilla.csv",
  Papa.unparse(
    { fields, data: costs.data.map((r) => fields.map((f) => r[f] ?? "")) },
    { escapeFormulae: true },
  ) + "\r\n",
);
const settings = Papa.parse(
  fs.readFileSync("data/private/prediction/entradas_simulador.csv", "utf8"),
  { header: true, skipEmptyLines: true },
);
for (const [campo, unidad] of [
  ["peso_comercial_pct", "%"],
  ["peso_economico_pct", "%"],
  ["intencion_minima_pct", "%"],
  ["roi_objetivo_pct", "% del horizonte"],
  ["margen_minimo_pct", "%"],
  ["recuperacion_max_meses", "meses"],
])
  if (!settings.data.some((r) => r.campo === campo))
    settings.data.push({
      campo,
      unidad,
      valor: "",
      estado: "usuario_debe_confirmar",
    });
saveTemplate(
  "entradas_simulador_plantilla.csv",
  Papa.unparse(settings.data, { escapeFormulae: true }) + "\r\n",
);
console.log(
  "Plantillas creadas en data/imports/prediction. Los CSV activos no se modificaron.",
);
