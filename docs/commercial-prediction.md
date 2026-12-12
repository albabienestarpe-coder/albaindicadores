# Predicción: resultados precalculados

El módulo de Predicción solo lee, filtra, ordena, formatea y visualiza los dos archivos recibidos. No contiene motor financiero, simuladores, parámetros editables, agregaciones de sedes ni exportación de nuevos CSV.

## Fuentes intactas

- `public/data/prediction/resultados_rentabilidad.csv`: 189 registros; 63 combinaciones de seis sedes y tres periodos (`dia`, `mes`, `anio`).
- `public/data/prediction/resultados_paquetes.csv`: 54 registros; seis sedes, tres periodos y tres paquetes.

Los nombres e identificadores se obtienen de los registros individuales. La selección se normaliza ordenando los identificadores y uniéndolos con guiones; se busca directamente la fila con esa clave y el periodo. No se suman sedes ni se convierten cifras entre periodos. Capital, reserva y recuperación se muestran desde sus columnas originales. Los valores ausentes permanecen como no disponibles.

## Pantallas

- **Rentabilidad proyectada** (`/prediccion/` o `/prediccion/rentabilidad/`): selección múltiple, periodo, siete KPI, ingresos frente a gastos y ganancia, composición del gasto y ganancia en los tres periodos publicados. Para una sede incluye sesiones, ingresos, precio y duración por paquete. Al elegir varias sedes, la sección de paquetes se oculta.
- **Comparativo de sedes** (`/prediccion/comparativo/`): selección múltiple, periodo e indicador. Solo consulta filas con `cantidad_sedes = 1`; orden descendente para los importes y sesiones, ascendente para recuperación. No genera recomendaciones ni puntajes.

La nota metodológica conserva los supuestos proporcionados por el usuario y advierte que los gastos publicados incluyen únicamente alquiler y sueldos. No representan ventas observadas ni ganancias garantizadas. Las tarjetas y gráficos no ofrecen tablas, edición, cálculos ni generación de CSV.

## Integración y archivos

- `src/features/prediction/results.ts`: selección y validación estructural. Comprueba las seis correspondencias, los 189 registros, las claves únicas y los 54 paquetes; no valida sumas financieras ni modifica importes.
- `src/features/prediction/ResultsView.tsx` y `Prediction.tsx`: presentación compartida de resultados.
- `src/services/csv/index.ts`: scope `prediction`, que solicita exclusivamente los dos archivos; el análisis mantiene su carga independiente.
- `src/config/navigation.ts` y `src/app/prediccion/`: únicamente las dos pantallas nuevas. Las rutas anteriores de simulación dejan de estar disponibles.
- `Metric.tsx` y `ChartCard.tsx`: modo visual opcional, sin controles de edición, tablas ni exportación. El comportamiento por defecto de otros módulos se conserva.
- `Dashboard.tsx`: conexión a las nuevas fuentes; elimina la exportación y los controles heredados de Predicción.
- `StrategicReport.tsx`: sustituye su anterior conexión comercial por la misma vista de resultados precalculados. Conserva el resto de su evaluación documental y navegación.
- `commercialLoader.ts` y `expenses.ts`: el antiguo `gastos_prediccion.csv` no está presente en los archivos recibidos; su ausencia queda como información pendiente en la evaluación histórica, sin bloquear el informe ni imputar importes. No se utiliza la plantilla como fuente de producción.
- `src/styles/simulator.css`: adapta selectores múltiples y distribución responsive con la identidad visual existente.

Se retiran los componentes exclusivos de simulación, configuración, riesgo, optimización, ranking y el adaptador comercial anterior, junto con sus pruebas exclusivas. Se conserva el motor financiero genérico y los resolutores utilizados por la evaluación histórica del Informe Estratégico; el nuevo módulo no los importa ni los ejecuta. Las pruebas históricas que necesitan el antiguo archivo de gastos utilizan la plantilla existente exclusivamente como fixture de pruebas.

## Verificación

`tests/published-results.test.ts` verifica las 63 combinaciones en tres periodos, selección sin agregación, conservación de capital y recuperación, paquetes, orden del comparativo, registros inválidos y carga exclusiva de los dos CSV. `tests/browser/published-results.spec.ts` compara los KPI con los archivos, verifica selección vacía, una sede, varias y todas, ausencia de entradas financieras y conservación de Análisis e Informe, en escritorio, tablet y móvil.

Los hashes SHA-256 de todos los CSV del proyecto se contrastan antes y después de la implementación. No se crean ni sobrescriben archivos CSV.
