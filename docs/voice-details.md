# Voz del consumidor: categorías y respuestas

La sección lee categorías generales de `voz_consumidor.csv`: `ciudad,grupo,categoria,conteo,base,unidad,seleccion_multiple`. El porcentaje general es `conteo / base × 100`, utilizando la base de respuestas válidas de cada pregunta. Una respuesta puede pertenecer a varias categorías; la suma de sus porcentajes puede superar 100 %.

El archivo `voz_consumidor_detalle.csv` contiene `ciudad,grupo,categoria,respuesta,conteo,base_categoria,base,porcentaje_categoria`. Está registrado en el manifest, pero se descarga únicamente cuando se abre una categoría en Voz del consumidor. No se incorpora a los otros análisis ni al simulador.

El detalle se cruza por la sede exacta (`ciudad`), `grupo` y `categoria`. Cada porcentaje se recalcula como `conteo / base_categoria × 100`; `porcentaje_categoria` permanece como valor publicado de referencia, sin usarlo para reemplazar el cálculo. No se suman las frecuencias visibles para reconstruir el denominador. La búsqueda ignora mayúsculas y acentos, conserva la base y ordena los resultados por frecuencia descendente.

Al cambiar de sede se cierra la categoría anterior. Expectativas y fidelización permanecen separadas. Las categorías y respuestas se descubren de los CSV, sin listas fijas. La clasificación continúa identificada como exploratoria.

Para actualizar, sustituye ambos CSV y actualiza sus versiones en el manifest. Publica nuevamente y recarga la pestaña: el catálogo y el detalle se comparten únicamente durante la sesión de la página. La aplicación no modifica los archivos de origen.
