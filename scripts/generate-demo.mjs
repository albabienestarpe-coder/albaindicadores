import { mkdirSync, writeFileSync } from "node:fs";
const root = "public/data";
mkdirSync(`${root}/analysis`, { recursive: true });
mkdirSync(`${root}/prediction`, { recursive: true });
const files = [];
function csv(id, folder, headers, rows) {
  const escape = (x) =>
    /[",\n]/.test(String(x))
      ? `"${String(x).replaceAll('"', '""')}"`
      : String(x);
  writeFileSync(
    `${root}/${folder}/${id}.csv`,
    [headers, ...rows].map((r) => r.map(escape).join(",")).join("\n") + "\n",
  );
  files.push([
    id,
    `${folder}/${id}.csv`,
    "demo-1",
    "demo",
    "Datos ficticios de demostración",
  ]);
}
const city = "Arequipa";
csv(
  "indicadores_regionales",
  "analysis",
  ["ciudad", "indicador", "valor", "unidad"],
  [
    ["registros", 420, "respuestas"],
    ["validas", 400, "respuestas"],
    ["interes", 81, "porcentaje"],
    ["aceptacion", 76, "porcentaje"],
    ["precio", 15, "PEN"],
    ["duracion", 15, "minutos"],
  ].map((r) => [city, ...r]),
);
function categories(id, data, multiselect = false) {
  csv(
    id,
    "analysis",
    [
      "ciudad",
      "grupo",
      "categoria",
      "conteo",
      "base",
      "unidad",
      "seleccion_multiple",
    ],
    data.map(([group, name, count]) => [
      city,
      group,
      name,
      count,
      400,
      "respuestas",
      multiselect,
    ]),
  );
}
categories("intencion_consumo", [
  ["intencion", "Definitivamente sí", 172],
  ["intencion", "Probablemente sí", 140],
  ["intencion", "Indecisos", 56],
  ["intencion", "Probablemente no", 24],
  ["intencion", "Definitivamente no", 8],
]);
categories("preferencias_precios", [
  ["precio", "S/ 10", 88],
  ["precio", "S/ 15", 184],
  ["precio", "S/ 20", 100],
  ["precio", "S/ 25", 28],
]);
categories("preferencias_duracion", [
  ["duracion", "10 minutos", 80],
  ["duracion", "15 minutos", 192],
  ["duracion", "20 minutos", 96],
  ["duracion", "30 minutos", 32],
]);
csv(
  "preferencias_paquetes",
  "analysis",
  ["ciudad", "grupo", "categoria", "conteo", "base", "precio", "duracion"],
  [
    [40, 36, 12, 0],
    [32, 104, 40, 8],
    [8, 44, 36, 12],
    [0, 8, 8, 12],
  ].flatMap((counts, i) =>
    counts.map((count, j) => [
      city,
      "paquete",
      `S/ ${[10, 15, 20, 25][i]} · ${[10, 15, 20, 30][j]} min`,
      count,
      400,
      [10, 15, 20, 25][i],
      [10, 15, 20, 30][j],
    ]),
  ),
);
categories("comportamiento_consumidor", [
  ["frecuencia", "Varias veces por semana", 112],
  ["frecuencia", "Una vez por semana", 168],
  ["frecuencia", "Cada dos semanas", 80],
  ["frecuencia", "Una vez al mes", 40],
  ["permanencia", "Menos de una hora", 48],
  ["permanencia", "Entre 1 y 2 horas", 184],
  ["permanencia", "Entre 2 y 3 horas", 124],
  ["permanencia", "Más de 3 horas", 44],
  ["motivo", "Compras", 172],
  ["motivo", "Entretenimiento", 116],
  ["motivo", "Comer o compartir", 80],
  ["motivo", "Otros motivos", 32],
  ["estres", "Frecuentemente", 176],
  ["estres", "A veces", 164],
  ["estres", "Rara vez", 48],
  ["estres", "Nunca", 12],
  ["momento", "Después de las compras", 164],
  ["momento", "Mientras espero", 136],
  ["momento", "Antes de regresar a casa", 100],
  ["factores", "Comodidad y relajación", 152],
  ["factores", "Higiene del servicio", 116],
  ["factores", "Precio accesible", 88],
  ["factores", "Privacidad", 44],
]);
categories("preferencias_diseno", [
  ["identidad", "Colores suaves", 244],
  ["identidad", "Colores neutros", 100],
  ["identidad", "Colores intensos", 56],
  ["logo", "Propuesta tipográfica", 232],
  ["logo", "Propuesta con símbolo", 168],
  ["sillon", "Modelo envolvente", 252],
  ["sillon", "Modelo abierto", 148],
  ["isla", "Diseño abierto", 224],
  ["isla", "Diseño semiprivado", 176],
  ["cantidad", "4 sillones", 228],
  ["cantidad", "3 sillones", 104],
  ["cantidad", "2 sillones", 68],
  ["distribucion", "Sillones separados", 256],
  ["distribucion", "Sillones en fila", 144],
  ["elementos", "Iluminación suave", 248],
  ["elementos", "Pantalla informativa", 152],
  ["ubicacion", "Zona de descanso", 216],
  ["ubicacion", "Cerca al patio de comidas", 120],
  ["ubicacion", "Pasillo principal", 64],
]);
categories(
  "voz_consumidor",
  [
    ["necesidades", "Descansar durante las compras", 228],
    ["necesidades", "Reducir el estrés", 192],
    ["necesidades", "Aliviar la tensión", 148],
    ["expectativas", "Higiene visible", 244],
    ["expectativas", "Facilidad de uso", 188],
    ["expectativas", "Atención cercana", 132],
    ["fidelizacion", "Buena experiencia", 252],
    ["fidelizacion", "Promociones", 180],
    ["fidelizacion", "Precio consistente", 148],
  ],
  true,
);
// No clustering or demographics have been supplied; this row is an explicit empty state.
csv(
  "segmentacion",
  "analysis",
  ["ciudad", "categoria", "conteo", "base", "estado"],
  [[city, "Sin modelo disponible", 0, 400, "pendiente"]],
);
csv(
  "parametros_regionales",
  "prediction",
  [
    "ciudad",
    "centro_comercial",
    "visitantes_diarios",
    "transeuntes_diarios",
    "conversion",
  ],
  [[city, "Centro comercial de ejemplo", 4000, 700, 3]],
);
csv(
  "modelos_predictivos",
  "prediction",
  ["ciudad", "modelo", "estado"],
  [[city, "Escenarios deterministas", "supuestos_demo"]],
);
csv(
  "sensibilidad_precios",
  "prediction",
  ["ciudad", "precio_referencia", "elasticidad"],
  [[city, 15, ""]],
);
writeFileSync(
  `${root}/manifest.csv`,
  [["id", "ruta", "version", "modo", "fuente"], ...files]
    .map((r) => r.join(","))
    .join("\n") + "\n",
);
console.log(`${files.length} CSV de demostración generados.`);
