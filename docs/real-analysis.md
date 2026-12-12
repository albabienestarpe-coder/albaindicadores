# Análisis del estudio real

El análisis lee exclusivamente los nueve CSV de `public/data/analysis/` catalogados en el manifest. No utiliza los parámetros regionales, modelos ni supuestos del simulador de predicción. Estos últimos conservan su implementación y datos de demostración.

## Criterios de lectura

- `ciudad` identifica una sede exacta. Los filtros separan Lima Bellavista y Lima Comas. El filtro superior agrupa prefijos de palabras de las etiquetas para facilitar la navegación; no produce estadísticas combinadas.
- Cada combinación de sede, archivo y `grupo` es una pregunta independiente. Las categorías y grupos se descubren de las filas, sin limitarse a las opciones del ejemplo.
- Porcentaje por alternativa = `conteo / base × 100`. No se usa la base general del estudio para sustituir las bases particulares y no se normalizan menciones múltiples para que sumen 100 %.
- Los indicadores principales de interés e intención agregan respuestas positivas por etiqueta dentro de cada pregunta, sin depender del orden de filas. El concepto y la diferenciación se muestran aparte, con sus escalas originales.
- Los indicadores de `indicadores_regionales.csv`, incluidos los adicionales, se muestran en un detalle desplegable con sus unidades. Los porcentajes publicados se conservan como referencia; si se muestra un cálculo relacionado, se hace con los conteos y la base de la pregunta.
- Precios y duraciones abiertos permanecen como texto, con su conteo y su base. Las celdas numéricas vacías de los paquetes no se convierten en cero y no provocan que se pierda una alternativa.
- Las alternativas de diseño identificadas como ambiguas permanecen en su categoría, sin repartir sus conteos entre opciones numeradas. Sin los activos y el cuestionario no se asignan imágenes o significados a «Opción 1», etc.
- La voz del consumidor se identifica como **categorización exploratoria**, conserva «Sin clasificar» y explica la selección múltiple. La segmentación continúa pendiente de un modelo validado.

## Reemplazar resultados

1. Reemplaza los nueve archivos conservando encabezados y nombres; no ejecutes el generador de demostración sobre datos reales.
2. Actualiza versión y fuente del manifest si cambian. La versión es metadata de actualización, no una lista de categorías ni de sedes.
3. Ejecuta pruebas y build, y despliega la aplicación Next.js según update-and-deploy.md. Los CSV comerciales se conservan fuera de public y se sirven por la API privada.
4. Recarga la pestaña tras desplegar. La aplicación solicita el manifest y los CSV sin caché HTTP del navegador; dentro de una pestaña comparte el catálogo para no descargarlo en cada navegación. Revisa las reglas de caché del CDN si el alojamiento las sobrescribe.

No se necesitan cambios de componentes al añadir sedes, categorías, grupos o indicadores dentro del contrato actual. Los datos del estudio no se modifican ni se regeneran durante las pruebas o la compilación.
