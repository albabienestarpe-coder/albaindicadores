# Actualizar CSV y desplegar

## Datos

Conserva los encabezados y el contenido UTF-8. Las encuestas publicadas permanecen en `public/data/analysis/`; los documentos comerciales y todos los CSV predictivos están en `data/private/analysis/` y `data/private/prediction/`. Nunca copies las condiciones comerciales a `public/`.

El manifiesto conserva sus identificadores. El lector central resuelve qué archivos deben solicitarse por `/api/data/` y cuáles son agregados publicados. Los CSV comerciales adicionales se definen en el cargador y se unen por `mall_id` y `modulo_id`. Los archivos se solicitan sin caché; recarga el navegador para obtener una nueva versión.

`entradas_simulador.csv` configura el formulario con sus encabezados reales: `campo,unidad,valor,estado`. Un valor vacío queda pendiente. Como el archivo actual no documenta restricciones, obligatoriedad ni descripciones, el resolver añade reglas semánticas de la aplicación y explica cuáles no proceden del CSV. Los campos adicionales necesarios para evitar supuestos implícitos se documentan en simulator-v2.md.

No ejecutes el generador de demostración sobre datos reales. Las modificaciones del usuario se guardan solo en memoria y no reescriben archivos.

## Verificación local

```sh
npm run lint
npm run typecheck
npm test
npm run test:browser
npm run build
npm start
```

El lanzador de producción local utiliza Next.js en 127.0.0.1. Las pruebas pueden ejecutarse contra un servidor existente con `TEST_BASE_URL`.

## Alojamiento

Se requiere un servidor compatible con Next.js y Node.js, no un alojamiento de archivos estáticos. El proyecto ya no genera una exportación en `out/`. No publiques exportaciones antiguas, porque pueden contener copias comerciales sin protección.

Para un alojamiento de Next.js:

1. Instala con `npm ci` y compila con `npm run build`.
2. Configura `ALBA_AUTH_USER` y `ALBA_AUTH_PASSWORD` como secretos del servidor. No uses variables `NEXT_PUBLIC_` para credenciales.
3. Usa HTTPS y arranca con `next start` o con la integración de servidor del proveedor.
4. No establezcas `ALBA_LOCAL_ONLY` en ese entorno. El arranque local `npm start` utiliza esa excepción exclusivamente con enlace de red a 127.0.0.1; para alojamiento usa el proceso Next normal.
5. Comprueba que una petición sin credenciales recibe 401, que las credenciales válidas permiten acceder y que `/data/prediction/condiciones_comerciales.csv` y `/data/analysis/centros_comerciales.csv` devuelven 404.
6. Incluye `data/private/**/*.csv` en el artefacto de servidor. La configuración de trazado de Next.js incorpora estos archivos a la ruta API.

Sin credenciales configuradas, la producción alojada responde 503. No hay usuarios ni contraseñas predeterminados. El código no contiene secretos y esta tarea no publica el proyecto.

Se conservan robots y metadatos para no indexar. La autenticación protege aplicación y API; noindex por sí solo no protege archivos. Los agregados de encuestas autorizados pueden seguir existiendo como recursos públicos; revisa su autorización antes de compartirlos.
