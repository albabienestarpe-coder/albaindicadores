export const analysisPages = [
  ["resumen", "Resumen general"],
  ["comportamiento", "Comportamiento del consumidor"],
  ["precios", "Precios y paquetes"],
  ["intencion", "Intención de consumo"],
  ["diseno", "Diseño e infraestructura"],
  ["voz", "Voz del consumidor"],
  ["centros", "Centros comerciales"],
  ["ubicaciones", "Evaluación de ubicaciones"],
  ["competencia", "Análisis de competencia"],
  ["hipotesis", "Validación de hipótesis"],
  ["segmentacion", "Segmentación"],
  ["comparacion", "Comparación regional"],
] as const;
export const predictionPages = [
  ["rentabilidad", "Rentabilidad proyectada"],
  ["comparativo", "Comparativo de sedes"],
] as const;
export const strategyPages = [
  ["resumen", "Objetivo del informe"],
  ["comercial", "Evaluación de inteligencia comercial"],
  ["branding", "Evaluación de branding e identidad visual"],
  ["comparacion-resultados", "Comparación de indicadores por sede"],
  ["viabilidad", "Evaluación de rentabilidad y viabilidad económica"],
  ["consolidado", "Consolidado general y comparativo de sedes"],
  ["conclusiones", "Resultado por paquete"],
] as const;
export const strategyGroups = [
  { label: "Analizando Datos", pages: strategyPages.slice(1, 4) },
  { label: "Prediciendo datos", pages: strategyPages.slice(4, 7) },
];
