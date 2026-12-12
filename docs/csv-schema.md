# CSV actuales

La aplicación utiliza nueve archivos de datos y un manifiesto. No necesita los CSV privados, plantillas ni archivos de demostración del simulador anterior.

## Encuestas

En `public/data/analysis/`:

- `intencion_consumo.csv`: interés, intención, valoración numérica y diferenciación del concepto.
- `preferencias_precios.csv`: preferencias de precio.
- `preferencias_duracion.csv`: preferencias de duración.
- `preferencias_paquetes.csv`: paquetes incluidos en el estudio original.
- `comportamiento_consumidor.csv`: hábitos y factores de compra.
- `preferencias_diseno.csv`: identidad, logotipo, sillón, isla, cantidad, distribución, elementos y ubicación.
- `voz_consumidor.csv`: categorías del estudio cualitativo que utiliza la evaluación comercial.

Encabezados comunes: `ciudad,grupo,categoria,conteo,base`. Se conservan los encabezados adicionales propios de cada archivo. Cada pregunta y sede mantiene su base; no se suman denominadores repetidos. Las categorías ambiguas no se asignan a imágenes numeradas. Selección múltiple no implica normalizar a 100%.

El catálogo `public/data/manifest.csv` contiene solo estas siete fuentes reales.

## Resultados precalculados

En `public/data/prediction/`:

- `resultados_rentabilidad.csv`: 189 registros, correspondientes a 63 combinaciones de sedes y tres periodos (`dia`, `mes`, `anio`). La clave es `seleccion_id` más `periodo`; los identificadores elegidos se ordenan y unen con guiones.
- `resultados_paquetes.csv`: 54 registros, correspondientes a seis sedes, tres periodos y tres paquetes. Se filtra por `sede_id`, `periodo` y `paquete`.

Capital requerido: `capital_inicial_pen`. Reserva: `reserva_liquidez_pen`. Recuperación: `recuperacion_meses` y `recuperacion_dias`. Los datos vacíos son no disponibles y no se convierten en cero.

La aplicación no calcula resultados financieros ni agrega sedes. Al modificar el capital o el precio, la persona que prepara el CSV debe actualizar fuera de la aplicación los resultados relacionados y sus combinaciones, si corresponde. La aplicación presenta lo escrito en cada columna sin corregirlo.
