# Publicar Alba con acceso privado

La versión actual es un informe en Next.js. Necesita alojamiento compatible con servidor Next.js; no debe publicarse como una exportación estática antigua.

## Configuración del alojamiento

1. Ejecutar `npm ci` y `npm run build`.
2. Establecer `ALBA_AUTH_USER` y `ALBA_AUTH_PASSWORD` como secretos del entorno de producción, nunca como variables `NEXT_PUBLIC_` ni dentro del código.
3. Usar HTTPS y el arranque de Next.js del proveedor. En un servidor Node usar `npx next start --hostname 0.0.0.0 --port <puerto>`.
4. No establecer `ALBA_LOCAL_ONLY`. `npm start` es una vista local que enlaza únicamente a 127.0.0.1 y no es el comando de publicación.
5. Volver a desplegar después de configurar los secretos para que la nueva versión los reciba.

El proxy de acceso falla cerrado: sin configuración responde 503, sin credenciales válidas responde 401, y con credenciales correctas permite consultar el informe. La protección incluye las páginas, los CSV y las imágenes del estudio.

## Verificación

Comprobar el acceso privado en la página principal y en `/data/prediction/resultados_rentabilidad.csv`. Sin credenciales ambas solicitudes deben quedar bloqueadas. Con credenciales válidas deben funcionar el objetivo, las siete pantallas, los mapas, las imágenes y los datos.

## Archivos que se publican

El repositorio contiene únicamente el informe actual, sus imágenes, sus mapas y las fuentes descritas en `csv-schema.md`. Las carpetas `data/` de trabajo antiguo, `out/`, `.next/`, `node_modules/`, capturas de pruebas y archivos `.env` no se incluyen en Git.

Para publicar nuevamente hace falta identificar el alojamiento y disponer de acceso a su configuración de producción. Un push a GitHub por sí solo no establece los secretos del servidor.
