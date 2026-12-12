# Simulador documental y visual V2

## Alcance implementado

Se conserva el proyecto Next.js, el motor financiero y las bibliotecas. Se eliminan tablas de la interfaz, manteniendo exportaciones CSV y PNG. `ChartCard` ofrece detalles mediante tarjetas y selección de categorías. `EvidenceVisual` compara una variable cuantitativa compatible a la vez; los campos cualitativos se presentan como contexto en tarjetas, sin asignarles números arbitrarios.

La voz utiliza barras seleccionables, diálogo nativo, distribución de respuestas por categoría, búsqueda y textos originales. Sus porcentajes generales usan respuestas válidas; el detalle usa la base de la categoría. No se suman menciones como personas únicas.

## Procedencia y resolución

Cada parámetro tiene valor, unidad, archivo, columna, mall/módulo, estado, obligatoriedad, restricciones y marca de personalización. El formulario se construye desde `entradas_simulador.csv`, y las relaciones documentales completan lo disponible. Los campos con valores conocidos están en Configuración avanzada; los faltantes necesarios se muestran inicialmente en grupos. Un cero requiere entrada explícita o «No aplica».

Fuentes utilizadas:

- condiciones_comerciales: claves de módulo, renta mínima, variable, gastos comunes, promoción, rentas anuales, incremento anual, IPC, plazo, pie, garantías, revisión, IGV y vigencia.
- tarifas_propuestas: plan, precio_pen, duracion_min, estado, fuente. PEN se deduce del encabezado precio_pen; no existe una columna moneda en ese CSV.
- parametros_inversion: parametro, valor, unidad, estado, fuente. El costo USD se convierte con el tipo de cambio ingresado. Se usa la cantidad por isla para un módulo, sin multiplicar automáticamente por todas las islas planificadas.
- entradas_simulador: campo, unidad, valor, estado. Sus valores actuales están vacíos; no aporta restricciones ni descripciones. Estas reglas se identifican como configuración de la aplicación, nunca como columnas inventadas del archivo.
- centros_comerciales, ubicaciones_comerciales, observacion_sedes, horarios_afluencia y validaciones_documentales: contexto y reservas de la ubicación.
- Encuestas, indicadores, voz y competencia: análisis contextual. Las preferencias solo permiten inicializar una mezcla si todos los paquetes tienen correspondencia exacta de precio y duración. La intención de consumo nunca se usa como conversión.

Los archivos heredados parametros_regionales, modelos_predictivos y sensibilidad_precios se conservan, pero los parámetros demostrativos no completan silenciosamente el nuevo simulador.

## Pendientes que no pueden automatizarse

Tráfico frente al módulo, conversión de pago, mezcla de paquetes, horario, días, preparación, disponibilidad, tipo de cambio, importación, tributos, acondicionamiento, equipamiento, gastos operativos, vida útil e impuestos. También requieren definición las reglas de renta, base de cargos, modalidad de garantía, tratamiento del pie de ingreso, porcentaje IPC, IGV y mes de inicio.

Se añaden campos explícitos para nacionalización, limpieza mensual, otros gastos, tratamiento de IGV, base de cargos, interpretación del pie y disponibilidad, porque los CSV originales no los desglosan suficientemente. Son entradas del usuario sin valores comerciales predeterminados. La tasa de descuento, préstamo, sensibilidad al precio y factor de demanda son opcionales; si no se configuran no se activa esa característica. VAN queda pendiente sin tasa.

La fianza documenta meses de cobertura, no un desembolso efectivo igual a ese valor. Si se elige fianza, se pide su costo y respaldo en efectivo. Si se elige depósito, se calcula con los meses documentados. No se cargan ambas modalidades simultáneamente.

## Experiencia y resultados

La selección de centro y módulo precarga datos. La configuración avanzada está cerrada inicialmente y permite restaurar los valores originales sin alterar CSV. La selección y las modificaciones se guardan por módulo en el contexto de sesión; una recarga las descarta.

Modo de ganancias: exige demanda y costos completos. Modo de clientes necesarios: no exige conversión ni crecimiento; resuelve la menor cantidad entera de sesiones para una utilidad neta mensual objetivo, calcula conversión y ocupación necesarias y advierte sobre capacidad y tráfico insuficientes.

Visualizaciones: KPI, líneas y áreas de ingresos/gastos/utilidad/caja, dona de inversión y mezcla, barras de gastos, cascada de resultados, líneas de equilibrio, embudo compatible de tráfico/demanda/atención, indicador radial de ocupación y progreso de capacidad. La afluencia del mall se mantiene fuera del embudo si no tiene periodo comparable.

Sensibilidad: intervalos definidos por el usuario para conversión, factor de precio, sillones, preparación o factor de duración; se comparan utilidad, inversión y capacidad. Sin elasticidad explícita, cambiar precios no cambia demanda.

Ranking: solo módulos con escenario completo y confirmado en la sesión, recalculados al mismo horizonte. Permite comparar utilidad, ROI, inversión, recuperación y conversión requerida. No se inventa un puntaje de oportunidad comercial.

Riesgo: escenarios hipotéticos con conversiones mínima, más probable y máxima. Monte Carlo solo se ejecuta tras justificar el intervalo y activar explícitamente una distribución triangular. Solo cambia la conversión; el resto de reglas comerciales y financieras se conserva. Los resultados caducan si cambian los parámetros. Los porcentajes son condicionados al supuesto, no probabilidades validadas de éxito comercial.

## Componentes

- Modificados: Dashboard, WorkspaceProvider, Metric, ChartCard, ChartCanvas, Analysis, Regional, QuestionChart, Voice, VoiceCategoryChart, Commercial, navegación, catálogo CSV, estilos globales y configuración Next.js.
- Creados: RecordCards, EvidenceVisual, resolver, model, ParameterField, PredictionResults, ScenarioLab, uncertainty, simulator.css, API privada y control de acceso de producción.
- El motor existente se amplía con costos comerciales por mes, diferencias entre gasto y pago, depreciación temporal y capacidad/demanda configurables. Sus fórmulas de préstamo, utilidad, acumulados, VAN y TIR se reutilizan.

## Seguridad y límites

Los CSV comerciales se trasladan a data/private sin cambiar sus contenidos. La ruta de lectura tiene lista permitida, validación de ruta y no-store. En producción alojada, la aplicación exige credenciales mediante proxy; el modo local escucha en 127.0.0.1. Se sustituye la exportación estática por ejecución Next.js porque los archivos estáticos públicos no permiten este control de acceso. Consulta update-and-deploy.md.

Las cotizaciones siguen por confirmar. No se determina el régimen fiscal, no se valida legalmente el contrato, no se deducen flujos de una observación cualitativa y no se recuperan activos, garantías ni capital de trabajo al final. Consulta financial-formulas.md para los supuestos exactos.

## Validación final

- 50 pruebas unitarias aprobadas, incluidas fórmulas, relaciones, fuentes, valores faltantes, garantías, renta, IGV, vida útil, inversión, caja, modo inverso y acceso privado.
- 41 pruebas de navegador aprobadas en desktop, tablet y móvil. Cuatro omisiones intencionales: el recorrido completo de rutas y el recorrido avanzado de riesgo/sensibilidad/ranking se ejecutan una sola vez en desktop; los modos principales y la privacidad se verifican en los tres tamaños.
- TypeScript y ESLint sin errores. Build de producción correcto; incluye la ruta API y el control de acceso.
- Prueba real de producción alojada simulada: sin credenciales 401; con credenciales temporales válidas 200; antigua URL pública de condiciones 404; cabecera private, no-store.
- El trazado del servidor incorpora los 14 CSV privados. Se retiraron 14 copias comerciales de una exportación antigua en out para evitar publicar accidentalmente datos sin protección.
- Los tres CSV predictivos que ya estaban versionados conservan su contenido según sus hashes Git; las encuestas y el manifiesto no presentan modificaciones. Los demás documentos comerciales se trasladaron sin alterar su contenido.
- Host local de producción disponible en http://127.0.0.1:3000 mediante npm start. Para desarrollo con recarga automática, detener ese proceso y ejecutar npm run dev.

## Revisión de precarga por sede

La precarga se amplía en `parameterSources.ts` y se audita en [parameter-preload-audit.md](parameter-preload-audit.md). Se da prioridad al dato del módulo sobre el plan general, se excluyen las cifras de demostración y se conservan las modificaciones del usuario. Los campos completados salen del panel de pendientes al perder el foco y siguen editables en Configuración avanzada. El resumen permite consultar todos los valores documentados y su procedencia.
