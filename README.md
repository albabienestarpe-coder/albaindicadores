# Alba Bienestar · Inteligencia comercial

Plataforma frontend en español para explorar estudios de mercado y simular una operación de bienestar. Next.js App Router, React, TypeScript estricto, Apache ECharts, Papa Parse y Lucide. Sin base de datos, autenticación ni servicios de pago. Los CSV se leen y los cálculos se ejecutan en el navegador.

## Empezar

Requiere Node.js 22.12 o superior y npm. En Windows PowerShell, si la política de ejecución bloquea `npm.ps1`, usa `npm.cmd` en lugar de `npm`.

```sh
npm ci
npm run dev
```

Abre **http://127.0.0.1:3000**. El desarrollo se limita a la interfaz de loopback.

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`build` genera una web estática en `out/`. `start` sirve esa exportación localmente, sin lógica de negocio en el servidor. No usar `next start` con `output: 'export'`. En otro puerto: configura la variable `PORT` al iniciar la previsualización estática.

## Qué incluye

- Dos módulos y 16 vistas: análisis del estudio y predicción comercial.
- Sidebar plegable, grupos contraíbles y menú móvil accesible.
- Filtros de ciudades descubiertas desde los CSV; comparación de indicadores y preferencias.
- Gráficos diferidos con tooltip, ampliación, tabla, exportación CSV e imagen PNG.
- Simuladores con 37 parámetros, escenarios pesimista/base/optimista/personalizado y horizontes de 1, 2, 3, 6, 12 y 24 meses.
- Motor independiente con capacidad, costos, impuestos simplificados, deuda, utilidad, caja, recuperación, ROI, VAN y TIR.
- Monte Carlo opcional con distribución triangular de conversión explícitamente aceptada por el usuario.
- Exploración de 36 combinaciones de precio, duración y sillones; ranking regional con riesgo pendiente de evidencia.
- Análisis conectado a los nueve CSV procesados del estudio real, con seis sedes independientes. El módulo de predicción conserva sus CSV y supuestos de demostración.
- Estados de carga, error y ausencia de evidencia; formularios con divulgación progresiva.

La segmentación permanece pendiente hasta disponer de un modelo validado. La voz del consumidor se identifica como categorización exploratoria; las respuestas «Sin clasificar» se conservan. Las opciones ambiguas de diseño se señalan sin redistribuir sus conteos. Las imágenes y el significado de las opciones requieren los activos y el cuestionario autorizados.

## Estructura

```text
public/data/             Catálogo y CSV públicos de análisis y predicción
src/app/                 Rutas, metadata, favicon y robots
src/components/          Layout, contexto del espacio, gráficos, tarjetas y estados
src/features/analysis/   Lectura visual del estudio y comparación regional
src/features/prediction/ Formularios, riesgo, optimización y ranking
src/services/csv/        Parseo, validación, filtros y agrupación
src/hooks/               Carga del catálogo compartida por sesión
src/utils/financial/     Motor financiero puro
src/utils/prediction/    Simulación de incertidumbre
src/styles/              Todo el CSS y los tokens de marca
tests/                   Pruebas unitarias y de navegador
docs/                    Contratos CSV, fórmulas y operación
scripts/                 Generador demo y previsualizador estático
```

Las selecciones de ciudad y los parámetros se conservan al navegar por las vistas mientras la pestaña permanece abierta. No se guardan en un servidor ni sobreviven a una recarga. Los CSV se solicitan una vez por sesión de carga; recargar el navegador obtiene el catálogo publicado. La versión del manifest se añade a la URL de cada CSV y se usa `cache: 'no-store'`.

## Datos y actualización

Consulta [el contrato CSV](docs/csv-schema.md), [las fórmulas financieras](docs/financial-formulas.md) y [la guía GitHub y despliegue](docs/update-and-deploy.md).

`node scripts/generate-demo.mjs` **sobrescribe** los CSV de ejemplo. No ejecutarlo después de incorporar datos reales. La aplicación y el build no ejecutan ese generador automáticamente.

Para cambiar la marca, empieza por `src/styles/variables.css`. Los breakpoints están concentrados en `responsive.css` (1600, 1200, 900 y 640 px); no pueden usarse variables CSS normales dentro de media queries. Los gráficos usan componentes ECharts seleccionados, cargados dinámicamente en el cliente.

## Pruebas de navegador

```sh
npm run test:browser
```

La configuración local usa Microsoft Edge instalado y valida 1440, 820 y 390 px. Para otro sistema usa `BROWSER_CHANNEL=chromium` e instala previamente el navegador de Playwright con `npx playwright install chromium`. La configuración acepta `TEST_BASE_URL` para probar una exportación estática ya servida, sin iniciar el servidor de desarrollo.

Las pruebas incluyen navegación, ausencia de desplazamiento horizontal, edición del simulador, tablas, diálogo accesible, riesgo explícito y estados sin segmentación. Los screenshots se guardan en `test-results/` y se excluyen de Git. CI ejecuta lint, tipos, unidades y build. El rendimiento y los Core Web Vitals deben medirse nuevamente en el alojamiento definitivo.

## Publicación y privacidad

Repositorio del proyecto: [albabienestarpe-coder/albaindicadores](https://github.com/albabienestarpe-coder/albaindicadores). La aplicación está preparada para exportación estática y despliegue en Vercel u otro hosting compatible. El despliegue en Vercel se configura importando este repositorio; no incluye secretos ni requiere variables de entorno.

La política predeterminada es **no indexar**: metadata `noindex, nofollow` y robots que desaconseja rastrear todas las rutas. No se genera sitemap público ni URL canonical inventada sin un dominio confirmado.

**Los archivos de `public/data/` son descargables directamente.** `noindex` y `robots.txt` no protegen información. Publica solo agregados autorizados; para datos privados, configura protección en el alojamiento antes de subirlos.

La intención de la encuesta y la aceptación no se convierten en ventas. Los escenarios son hipótesis, y las probabilidades Monte Carlo dependen de los supuestos elegidos, sin validación comercial. Consulta las limitaciones del modelo antes de tomar decisiones.
