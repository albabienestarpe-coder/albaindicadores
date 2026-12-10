# Actualizar CSV y publicar

## Incorporar resultados

1. Procesa y valida los resultados en Python fuera de esta aplicación. Exporta únicamente agregados autorizados en UTF-8, según [csv-schema.md](csv-schema.md).
2. Reemplaza los CSV en `public/data/analysis/` y `public/data/prediction/`, conservando IDs y columnas.
3. Para una ciudad nueva, agrega sus filas con el mismo nombre de `ciudad` en los archivos pertinentes, incluidos indicadores y parámetros regionales. No hay que editar listas de ciudades, filtros ni componentes.
4. Para incorporar cruces de paquetes, añade `preferencias_paquetes` al manifest si no existe. Para segmentos, publica sus filas con `estado=disponible`. No marques un modelo pendiente como disponible sin resultados.
5. Actualiza `version` y `fuente` de cada archivo cambiado en `manifest.csv`. Cambia `modo` a `real` solo para datasets que realmente contienen resultados autorizados. Reemplaza todos los ejemplos antes de una entrega definitiva.
6. Revisa los supuestos financieros. Los valores predeterminados son demostrativos, incluso si los resultados del estudio ya son reales. Opcionalmente publica columnas financieras regionales documentadas; completa los demás parámetros desde el simulador.
7. Ejecuta `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Verifica el estudio con `npm start`. Comprueba ambas vistas y los filtros de la nueva ciudad.

No ejecutes `scripts/generate-demo.mjs` sobre datos reales: sobrescribe los archivos de ejemplo. No existe carga visible de archivos y no se necesita.

## Control de versiones en GitHub

El repositorio remoto es https://github.com/albabienestarpe-coder/albaindicadores y la rama principal es `main`. Esta carpeta tiene su propio repositorio Git, independiente de otros proyectos vecinos. `.gitignore` excluye dependencias, builds, secretos, capturas y resultados de pruebas. Conserva `package-lock.json` para instalaciones reproducibles.

Para actualizar desde GitHub: abre el CSV con **Edit file**, reemplaza su contenido, actualiza el manifest y crea un commit o pull request. Para cambios de múltiples CSV relacionados, utiliza una rama y un solo pull request para mantenerlos coherentes. La acción `.github/workflows/ci.yml` verifica tipos, lint, unidades y compilación en cada PR y push a `main`.

Antes de integrar revisa que no existan nombres, teléfonos, correos, identificadores, respuestas individuales ni información confidencial. El contrato se basa en datos agregados y no incluye autenticación.

## Vercel

1. Importa el repositorio desde tu cuenta de Vercel.
2. Selecciona Next.js, Node.js 22 o superior, comando de instalación `npm ci` y compilación `npm run build`.
3. El proyecto usa `output: 'export'`; el resultado estático está en `out/`. Si eliges un preset estático, configura ese directorio como salida.
4. Publica primero en preview y comprueba los CSV directamente y las rutas `/analisis/` y `/prediccion/`.
5. Integra en `main` para publicar la siguiente versión. Sustituir CSV requiere un nuevo build/despliegue; el navegador vuelve a leer el catálogo al recargar.

No se requieren secretos, servidor de aplicación, base de datos ni variables de entorno. Subir a GitHub y desplegar en Vercel son pasos distintos: después de subir el proyecto, importa el repositorio en tu cuenta de Vercel para publicar el sitio.

## Otro alojamiento estático

Publica el contenido de `out/` preservando la estructura de carpetas. Configura rutas con `index.html` en cada directorio: la aplicación usa `trailingSlash: true`. El hosting debe servir `.csv` como texto UTF-8, `.js` como JavaScript y `.css` como CSS. No se necesita una regla de SPA que envíe todos los archivos a la página principal, ya que cada ruta tiene su HTML exportado.

Next.js también exporta payloads de navegación `__next.*.txt`. En un servidor estático genérico hay que resolver sus URLs a los archivos anidados exportados; por ejemplo, `__next.analisis.$d$section.__PAGE__.txt` corresponde a `__next.analisis/$d$section/__PAGE__.txt`. El previsualizador local ya aplica esta resolución y el tipo `text/x-component` para solicitudes RSC. Comprueba estas rutas en otro alojamiento para evitar errores de prefetch o recargas completas; no excluyas estos archivos al publicar `out/`.

Si el alojamiento impone un prefijo de ruta distinto de `/`, habrá que configurar `basePath` y adaptar las URLs de los CSV; este proyecto está preparado para un dominio en la raíz. No se ha configurado un dominio canonical porque aún no se ha indicado uno.

Evita caché permanente de `/data/manifest.csv`. Los CSV incluyen su versión en el query string y se solicitan sin caché desde el cliente, pero un CDN con reglas propias podría ignorarlo. Tras desplegar, recarga la pestaña y verifica el aviso de modo, la fuente y los resultados.

## Privacidad y SEO

Noindex, nofollow y robots se mantienen por defecto; no se genera sitemap público. No son mecanismos de seguridad: los archivos estáticos son accesibles por URL. Si el contenido es privado, activa protección de acceso del alojamiento **antes** de subir datos reales. El hecho de alojar el código en un repositorio privado no vuelve privados los CSV desplegados.

Publicar el dashboard para indexación o cambiar su política de acceso requiere una decisión explícita del cliente. En ese caso se deberán revisar metadata, dominio canonical, Open Graph y sitemap junto con la autorización para hacer públicos los agregados.
