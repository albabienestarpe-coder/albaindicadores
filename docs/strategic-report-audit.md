# Auditoría e integración del informe estratégico

## Revisión previa a la implementación

Arquitectura: Next.js App Router, React, TypeScript y ECharts; servicios PapaParse, catálogo dinámico con manifiesto y validación de claves. `public/data/analysis` contiene encuestas; `data/private/analysis` y `data/private/prediction` se leen mediante `/api/data`. `public/data/prediction/gastos_prediccion.csv` contiene gastos por mall y módulo. `data/imports` es una copia de entrada y no una segunda fuente del catálogo. No hay base de datos.

`Dashboard` concentra menú, filtros y exportación. Análisis tiene doce vistas, Predicción ocho. `WorkspaceProvider` conserva selección de sedes/módulos y borradores por `mall_id|modulo_id` en memoria durante la sesión; recargar la página los reinicia. `useCatalog` comparte la lectura en sesión. El informe debe usar ese mismo proveedor, sin formularios financieros adicionales ni almacenamiento independiente.

Análisis usa `question`, `rate`, `isPositive`, `preferred` y `metric`: porcentaje = conteo/base de la pregunta ×100. Los porcentajes de preguntas de selección múltiple no se suman para crear aceptación. `QuestionChart`, `ChartCard`, `Metric`, `bars`, `RecordCards`, `IndicatorInfo` y los estilos pastel son reutilizables. Las conclusiones existentes describen líderes, bases y ambigüedades.

Predicción usa `prepareExpenseModel`, `resolveDraftExpenses` y el único motor `simulate`: ingresos, gasto, utilidad, acumulado, ROI, recuperación, equilibrio, VAN/TIR. El informe consumirá directamente estos resultados sin cambiar parámetros ni horizonte. Los totales manuales sustituyen componentes. Los parciales nunca son totales. El modelo simplificado declara capacidad física desconocida. Los rankings existentes son comparaciones de un indicador o escenarios financieros completos; no existe metodología integral validada.

## Brechas y reutilización

| Requerimiento                              | Estado       | Origen / recurso                                                                                      | Adaptación y pendiente                                                                                            |
| ------------------------------------------ | ------------ | ----------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Comportamiento, factores, preferencias     | EXISTENTE    | comportamiento_consumidor, preferencias_precios/duracion/paquetes; question, preferred, QuestionChart | Selección ejecutiva por sede y enlaces a detalle                                                                  |
| Interés e intención                        | EXISTENTE    | intencion_consumo; rate/isPositive                                                                    | Mismo numerador, denominador y fórmula de Análisis                                                                |
| Necesidades, expectativas y voz            | REUTILIZABLE | voz_consumidor, voz_consumidor_detalle; question, Voice                                               | Resumen de categorías, enlace al detalle cargado bajo demanda; no inventar un grupo necesidades que no existe     |
| Branding, logo, sillones, isla y elementos | REUTILIZABLE | preferencias_diseno; QuestionChart, Design                                                            | Seleccionar pregunta y sede, conservar categorías ambiguas                                                        |
| Aceptación y diferenciación                | PARCIAL      | intencion_consumo, grupos aceptacion/diferenciacion                                                   | Mostrar distribución y porcentaje de notas 4–5; no llamar aceptación positiva sin validar los anclajes originales |
| Asociación y comprensión de marca          | SIN DATOS    | No hay pregunta directa identificada                                                                  | Requiere pregunta y respuestas del instrumento original; no se infiere del logo                                   |
| Rentabilidad                               | EXISTENTE    | gastos_prediccion, condiciones_comerciales, tarifas_propuestas, borradores; prepareExpenseModel       | Consumir resultado exacto, gastos parciales y cobertura contable bloquean viabilidad                              |
| Capacidad operativa                        | SIN DATOS    | observacion_sedes, ubicaciones_comerciales                                                            | Observaciones no son una capacidad validada; confirmar restricciones por módulo                                   |
| Comparativo de seis sedes                  | REUTILIZABLE | Regional, barras y métricas compartidas                                                               | Excluir TRU solo en Informe; Cajamarca conserva dos alternativas, selección explícita sin promediar               |
| Puntaje integral                           | NUEVO        | No existe criterio integral aprobado                                                                  | Propuesta configurable: intención, notas 4–5 y ROI normalizado; sin pesos predeterminados ni ranking definitivo   |
| Recomendación y próximos pasos             | PARCIAL      | métricas, escenarios y validaciones_documentales                                                      | Decisión condicionada a seis escenarios comparables, viabilidad, criterios y confirmaciones; no forzar dos sedes  |

## CSV inspeccionados

Se inspeccionaron los encabezados, grupos, tamaños, valores vacíos y registros de todos los CSV públicos, privados y de entrada. El inventario de encabezados se adjunta en `strategic-csv-inventory.md`.

Las encuestas son seis sedes: Arequipa, Cajamarca, Chiclayo, Huancayo, Lima Bellavista y Lima Comas. Los siete malls incluyen Trujillo, que se conserva en los módulos previos. Hay ocho alternativas económicas, dos en Cajamarca. Las relaciones económicas usan ambas claves; observaciones con módulo vacío solo describen el mall y deben identificarse así.

`segmentacion` está pendiente. `parametros_regionales`, `modelos_predictivos` y `sensibilidad_precios` están marcados demo y no son evidencia del informe. Los gastos totales, tipo de cambio, reglas contractuales e impuestos del nuevo CSV están incompletos. Las cotizaciones no están confirmadas. Las observaciones y validaciones contienen discrepancias de área, identidad de Cajamarca, capacidad de Chiclayo, tarifa y vigencia contractual.

## Estructura elegida

Resumen ejecutivo; inteligencia comercial por sede; branding por sede; viabilidad por alternativa; comparativo y decisión. Se reutilizan tarjetas, gráficos, filtros de sede y enlaces a Análisis/Predicción. No hay tablas ni nuevos CSV en la interfaz.

## Metodología de decisión propuesta

El usuario debe definir pesos, mínimo de intención, mínimo de notas 4–5 y ROI objetivo; confirmar la interpretación de la escala con el cuestionario y aceptar expresamente los criterios. Intención y concepto ya están en 0–100. Puntaje económico = limitar(ROI / ROI objetivo ×100, 0, 100). Puntaje = suma(peso × dimensión) / suma(pesos). Los datos faltantes no se reemplazan por cero ni se redistribuyen pesos. Los puntajes describen una decisión bajo supuestos; no son probabilidades ni resultados confirmados.

Para comparar se exige el mismo horizonte, mes de inicio y paquete de referencia. Se usa el borrador existente de cada alternativa sin recalcularlo bajo otro horizonte. Para recomendar se exige inversión positiva, cobertura contable/caja completa, utilidad positiva durante el horizonte, recuperación dentro del horizonte, umbrales comerciales, aceptación de criterios, confirmación documental y operativa por alternativa. Deben estar evaluadas las seis sedes; un empate en el corte no se rompe arbitrariamente. Las confirmaciones pertenecen a la versión exacta del escenario y caducan cuando cambia.

## Datos y decisiones pendientes

- Completar gastos, demanda, calendario e impuestos en la configuración existente de Predicción. No requiere CSV nuevo.
- Confirmar anclajes de escala con el instrumento original antes de interpretar notas 4–5 como aceptación. Incorporar documentación de escala al origen si se obtiene; no requiere duplicar encuestas.
- Comprensión/asociación de marca: no medida directamente. Solo una medición nueva justificaría nuevas preguntas en los archivos de encuesta existentes.
- Resolver discrepancias en validaciones_documentales y condiciones_comerciales; confirmar layout, capacidad, identificación y contrato en los archivos existentes. Las confirmaciones del informe registran decisiones de sesión, no cambian los CSV.
- Aprobar pesos y umbrales de decisión: controles editables, sin supuestos silenciosos ni pesos definitivos.
