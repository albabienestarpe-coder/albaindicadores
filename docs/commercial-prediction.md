# Informe y resultados actuales

La aplicación conserva únicamente las siete pantallas del informe. Se retiraron las rutas anteriores de Análisis y Predicción, los motores financieros, formularios, criterios de recomendación, plantillas y datos de demostración que ya no corresponden a la versión actual.

## Resultados financieros

`src/features/prediction/results.ts` busca y ordena los registros de los dos CSV de resultados. `ResultsView.tsx` presenta indicadores, gráficos y el mapa; `PackageResults.tsx` filtra los indicadores de un paquete. No se generan nuevos resultados financieros ni CSV desde estas vistas.

El capital, reserva y recuperación se muestran directamente desde sus columnas originales. Los cambios en los archivos se leen al recargar la página. Los importes ausentes permanecen como no disponibles.

## Estudio de mercado

`src/features/strategy/StrategicReport.tsx` muestra el objetivo y las dos evaluaciones originales mediante los CSV del estudio. `BrandingQuestions.tsx`, `BrandingGuide.tsx` y `DesignGallery.tsx` conservan las explicaciones, imágenes, votos, empates y opciones ambiguas.

`SurveyComparison.tsx` y `surveyPreferences.ts` ofrecen los diez aspectos de comparación. Para cada opción se calcula el promedio simple de los porcentajes de las sedes seleccionadas, todas con el mismo peso. No se pondera por cantidad de encuestados. El ranking usa valores sin redondear y conserva empates. Las opciones sin dato en alguna sede quedan fuera del ranking y se identifican expresamente.

## Fuentes e imágenes

El cargador `src/services/csv/index.ts` solo utiliza las siete encuestas del manifiesto y los dos resultados financieros. Las imágenes del estudio y los mapas originales se conservan en `public/` y se sirven bajo la misma protección de acceso de la aplicación. Los CSV y las imágenes actuales no se reescriben desde el informe.
