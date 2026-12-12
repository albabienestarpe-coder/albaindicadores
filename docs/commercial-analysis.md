# Análisis comercial V2

El módulo existente conserva Next.js, React, ECharts, PapaParse, filtros de ciudad/sede, mapa, exportaciones, estilos y rutas existentes. No utiliza base de datos. El contenido de los CSV originales se conserva. La evolución del módulo predictivo se documenta en simulator-v2.md.

## Fuentes y carga

El catálogo de análisis incorpora los siete CSV comerciales de `data/private/analysis/`. Lee además `condiciones_comerciales.csv` y `tarifas_propuestas.csv` desde su ubicación original en `data/private/prediction/`, sin ejecutar modelos ni cargar parámetros predictivos. El manifiesto original permanece intacto. La voz detallada conserva su carga bajo demanda.

`commercialLoader.ts` valida encabezados, tipos numéricos, horas, claves únicas y referencias. Un error se presenta mediante el estado de error y reintento del dashboard. Los valores nulos se mantienen como desconocidos.

## Correspondencia y relaciones

| Sede de encuesta / filtro | mall_id |
| --- | --- |
| Arequipa | ARE |
| Cajamarca | CAJ |
| Chiclayo | CHI |
| Huancayo | HUA |
| Lima Bellavista | BEL |
| Lima Comas | COM |
| Trujillo (sin encuestas) | TRU |

La correspondencia está declarada en `surveyMall`. Los módulos, condiciones y observaciones se unen por `(mall_id, modulo_id)`; no se asignan observaciones sin módulo por aproximación. Cajamarca y Huancayo conservan observaciones de sede sin módulo confirmado. El vínculo comercial de Cajamarca no resuelve la identificación contradictoria de su guía.

## Indicadores y fórmulas

- Afluencia: visitas reportadas, periodo y GLA originales. Promedio mensual únicamente con periodo mensual confirmado o anual / 12. No se calcula promedio diario porque no hay fechas y número exacto de días. Son entradas, no personas únicas.
- Ubicaciones: áreas, nivel, renta mínima, condiciones físicas, capacidad estimada y limitaciones. Costo por m² = renta mínima / área propuesta, con denominador positivo. Es provisional ante discrepancia de área observada, dimensiones o validación documental. No incluye IGV ni cargos adicionales.
- Competencia: conserva puntos y sillones por observación. Marcas identificadas = nombres distintos con puntos positivos, excluyendo operadores sin nombre y registros de ausencia. No es un censo exhaustivo.
- Precio por minuto = precio / duración positiva. Se comparan propuestas del Canvas, observaciones y preferencias declaradas. No son ventas ni elasticidad validada.
- Intención global = suma de respuestas positivas / suma de bases de intención por sede × 100. La base se cuenta una vez por sede; nunca se promedian porcentajes regionales.
- Horarios: intervalos cualitativos en un eje de 0 a 24 horas. Un inicio sin fin se conserva en el detalle sin inventar un intervalo. No se estima afluencia horaria.
- Comparación regional: comparte la selección del mapa con los indicadores existentes. Las filas comerciales corresponden a módulos; las encuestas repetidas en diferentes módulos no deben sumarse. Trujillo aparece como solo cotizada.

## Hipótesis

El cruce temático selecciona preguntas y categorías relacionadas para mostrar conteos, bases y porcentajes. No prueba la hipótesis. Los estados documentados son respaldada, parcialmente respaldada, no respaldada y evidencia insuficiente. Las fuentes no incluyen criterios previos ni umbrales validados: se utiliza evidencia insuficiente, sin clasificaciones automáticas por porcentajes arbitrarios. Las categorías múltiples no se suman como personas distintas. Se incluyen categorías de atención al cliente como evidencia relacionada.

## Pendientes documentales

Se conservan ambos valores y acciones de `validaciones_documentales.csv`: áreas de Comas, Bellavista y Huancayo; identidad de Cajamarca; renta variable Canvas/propuesta; duración Canvas/guía; vigencia de cotizaciones. También se muestran periodos de afluencia desconocidos y capacidades no confirmadas. Las fuentes individuales de cada discrepancia no están especificadas en ese CSV y no se inventan.

## Archivos de implementación

Creados: `commercialLoader.ts`, `commercialData.ts`, `Commercial.tsx`, `IndicatorInfo.tsx`, `commercial.css`, `tests/commercial.test.ts`, `tests/browser/commercial.spec.ts` y este documento.

Actualizados: `Analysis.tsx`, `Regional.tsx`, `data.ts`, `services/csv/index.ts`, `navigation.ts`, `Dashboard.tsx`, `Metric.tsx`, `ChartCard.tsx`, `globals.css`, `tests/csv.test.ts` y `tests/browser/analysis.spec.ts`.

Los componentes compartidos incorporan ayuda mediante un diálogo nativo con cierre por Escape y foco gestionado por el navegador. El detalle se monta al abrirlo. Los detalles usan tarjetas accesibles; no hay tablas en la interfaz.

## Acceso e indexación

Se conserva la prohibición de indexar. Los CSV comerciales se sirven desde una API privada, protegida por autenticación en producción. Consulta update-and-deploy.md. No se ha publicado el proyecto.

## Validación actual

Consulta simulator-v2.md para los resultados del conjunto de cambios actual.
