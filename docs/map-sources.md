# Mapa de selección regional

El contorno de `public/maps/peru.json` se extrajo de Natural Earth Admin 0, resolución 1:110m (dominio público):
https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson

Las coordenadas son referencias urbanas, no ubicaciones de los locales ni datos de la encuesta. Se contrastaron con:
https://www.geonames.org/PE/largest-cities-in-peru.html
https://www.geodatos.net/en/coordinates/peru

Los límites departamentales de `public/maps/departments-source.json` proceden de https://github.com/juaneladio/peru-geojson/blob/master/peru_departamental_simple.geojson (fuente indicada por el repositorio: INEI-2007). Se conserva el archivo de origen y su licencia MPL-2.0 en `public/maps/departments-LICENSE.txt`.

Los polígonos y los puntos usan la misma proyección equirectangular simplificada. Se colorean departamentos como ayuda de selección, sin atribuirles resultados completos: Arequipa, Cajamarca, Lambayeque para Chiclayo y Junín para Huancayo. Lima solo se colorea si están seleccionadas tanto Bellavista como Comas. Con una sola sede seleccionada, el punto permanece activo pero el territorio no se rellena como seleccionado. Esta agrupación visual no representa las direcciones administrativas exactas de los locales ni combina estadísticas.

Las sedes disponibles se descubren de los CSV. Se agrupan visualmente por ciudad con el mismo adaptador de filtros. Lima abre Bellavista y Comas como selecciones independientes: nunca se suman sus respuestas ni se crea una estadística conjunta. Una ciudad con una sola sede activa o desactiva esa sede al pulsar el punto.

Para incorporar un punto nuevo, agregar a `cities` su nombre coincidente con el filtro y coordenadas verificadas. Una sede sin coordenadas sigue disponible en la lista accesible; no se inventa una posición. La lista y los puntos admiten teclado, y seleccionar/limpiar todas conserva el comportamiento de los filtros anteriores. El mapa no requiere red en ejecución ni APIs de pago.
