# Entrega técnica: Informe estratégico

## Trabajo reutilizado

- Análisis ya resolvía comportamiento, preferencias de precio/duración/paquete, intención, interés, diseño y voz. El informe conserva las bases independientes y las opciones ambiguas mediante `question`, `rate`, `preferred` y `QuestionChart`.
- Predicción ya resolvía gastos automáticos/manuales, inversión, utilidad, flujos, ROI, recuperación y equilibrio. El informe consume `prepareExpenseModel` con el mismo borrador, calendario y horizonte. No aplica valores de otra sede.
- Se reutilizaron `Dashboard`, `WorkspaceProvider`, `useCatalog`, `LocationFilters`, `Metric`, `ChartCard`, barras, líneas, tooltips, exportación y estilos pastel. Las visualizaciones siguen sin tablas.

## Adaptaciones

- `studySummary` extrae el resumen de encuestas que utilizaba Análisis. Análisis y el informe consumen esa función; Regional comparte el criterio numérico 4–5.
- `profitMargin` concentra el margen compartido con el ranking heredado. Su presentación anterior conserva el comportamiento existente.
- El generador de barras admite espacio opcional para etiquetas ejecutivas.
- El menú y `Dashboard` incorporan el tercer módulo, sus filtros y exportación dinámica. El proveedor comparte las decisiones del informe en memoria, junto con los borradores existentes.

## Funcionalidades nuevas

- Cinco rutas: resumen ejecutivo, inteligencia comercial, branding, viabilidad y comparativo/decisión.
- Alcance de seis sedes; Trujillo continúa en Análisis y Predicción. Las alternativas de Cajamarca permanecen independientes y se seleccionan expresamente.
- Resumen comercial y de marca con conclusiones calculadas, límites de medición y accesos al detalle existente.
- Viabilidad por alternativa y confirmaciones operativas/documentales que caducan al cambiar el escenario o sus fuentes.
- Metodología propuesta configurable, sin pesos predefinidos. Los datos faltantes, diferencias de base, inviabilidad y empates bloquean recomendaciones no sustentadas.
- Selección dinámica de dos sedes cuando hay seis escenarios completos y comparables y se cumplen los criterios explicitados. La interfaz explica cuándo no es posible concluirla.

## Fuentes

El catálogo conserva sus 24 datasets. El informe utiliza las encuestas de intención, comportamiento, preferencias y voz; centros, ubicaciones, observaciones y validaciones documentales; gastos, condiciones y tarifas mediante los adaptadores existentes. La voz detallada se consulta en su vista original, con lectura bajo demanda. Las hipótesis, horarios, competencia e inversión se mantienen disponibles en los módulos de detalle y fueron auditados. Segmentación sigue pendiente; los tres datasets de demostración no alimentan la decisión.

No se crearon, movieron, borraron ni editaron archivos CSV en esta implementación. El inventario completo está en [strategic-csv-inventory.md](strategic-csv-inventory.md).

## Archivos de esta implementación

- Nuevos: `src/app/informe/page.tsx`, `src/app/informe/[section]/page.tsx`, `src/features/strategy/data.ts`, `src/features/strategy/StrategicReport.tsx`, `src/features/analysis/studySummary.ts`, `src/styles/strategy.css`.
- Adaptados: `src/components/layout/Dashboard.tsx`, `WorkspaceProvider.tsx`, `src/config/navigation.ts`, `indicatorHelp.ts`, `src/features/analysis/Analysis.tsx`, `Regional.tsx`, `src/features/prediction/Ranking.tsx`, `src/utils/financial/engine.ts`, `src/components/charts/options.ts`, `src/styles/globals.css`, `README.md`.
- Pruebas nuevas: `tests/strategy.test.ts`, `tests/browser/strategy.spec.ts`.
- Documentación: auditoría/brechas/metodología, inventario CSV y esta entrega.

## Pendientes de información y validación

Completar los siete parámetros y sus gastos pendientes en Predicción; confirmar impuestos y depreciación; validar el cuestionario original y los anclajes de la escala; resolver discrepancias de identidad, área, capacidad, tarifario y contrato; elegir pesos, mínimos y ROI objetivo. Los controles del informe registran decisiones de sesión, sin alterar documentos.

Comprensión y asociación de marca no están medidas directamente. No se inventan porcentajes ni se infieren de diseños. La capacidad física no está calculada en el modelo simplificado. Los criterios y confirmaciones no sustituyen la medición ni la revisión documental.

Los borradores y decisiones permanecen durante la navegación de la sesión. Recargar descarta esa configuración, tal como ocurría en Predicción; no se incorporó persistencia adicional.

## Validación

Las pruebas unitarias verifican las seis sedes, ambas alternativas de Cajamarca, igualdad de indicadores y resultados entre módulos, actualización de borradores, bloqueo con parciales/metas/cobertura incompleta, criterios faltantes, selección dinámica, comparabilidad, confirmaciones caducadas, inviabilidad, empates y ausencia de mutaciones del catálogo.

Las pruebas de navegador del informe verifican gráficos y filtros, alcance de seis sedes, branding, datos no medidos, ausencia de tablas y desbordamientos, navegación directa a Predicción y regreso con los mismos parámetros y resultados en escritorio, tablet y móvil.

Resultado final: 79 pruebas unitarias aprobadas; regresión completa de navegador con 56 aprobadas y 4 omitidas intencionalmente (recorridos exhaustivos de rutas y simulaciones avanzadas se ejecutan una sola vez en escritorio). Las 12 pruebas específicas del informe aprobaron en los tres tamaños. ESLint, TypeScript y build de producción correctos. Las cinco rutas nuevas y los módulos anteriores responden HTTP 200 en el host local. La comprobación del build de producción en móvil mostró seis sedes, cero tablas, cero desbordamientos y cero errores de JavaScript.
