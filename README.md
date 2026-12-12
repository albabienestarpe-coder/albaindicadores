# Alba Bienestar · inteligencia comercial

Aplicación existente en Next.js, React, TypeScript, ECharts y PapaParse. No utiliza base de datos. Análisis describe las encuestas y observaciones comerciales. Predicción visualiza exclusivamente los resultados precalculados de `resultados_rentabilidad.csv` y `resultados_paquetes.csv`.

## Iniciar

```sh
npm install
npm run dev
```

Abre http://127.0.0.1:3000. El servidor de desarrollo escucha únicamente en la interfaz local.

```sh
npm run lint
npm run typecheck
npm test
npm run test:browser
npm run build
npm start
```

`npm start` sirve el build de Next.js en 127.0.0.1. Para otro puerto, establece `PORT`. La aplicación ya no se exporta a `out/`: los archivos comerciales se sirven mediante una ruta privada de servidor. No hay base de datos ni persistencia de escenarios en servidor.

## Uso

El análisis conserva ciudades y sedes separadas, mapa, preguntas, diseño, voz, comparación regional y evaluación comercial. Los gráficos permiten consultar categorías, abrir detalles en tarjetas, ampliar y exportar CSV o PNG. No hay tablas. La voz abre un diálogo con distribución de respuestas, búsqueda, conteos y bases independientes.

Predicción tiene dos pantallas: «Rentabilidad proyectada» y «Comparativo de sedes». Permite seleccionar una, varias o las seis sedes y consultar día, mes o año. Las 63 combinaciones se buscan directamente en el CSV; no se suman sedes ni se recalculan ingresos, gastos o recuperación.

Los únicos controles de Predicción son selectores de sedes, periodo e indicador comparativo. No hay formularios financieros, escenarios editables, tablas ni generación de CSV. Los archivos originales se mantienen intactos.

Los KPI muestran sesiones, ingresos, gastos, ganancia operativa, capital inicial, reserva y recuperación. Los resultados por paquete se muestran para una sede individual. El comparativo ordena exclusivamente registros individuales, sin calcular nuevos indicadores.

El [Informe estratégico](/informe/) agrupa los pasos 2–4 en «Analizando Datos» y 5–7 en «Prediciendo datos». El mapa de Perú permite seleccionar sedes, manteniendo Comas y Bellavista independientes. La conexión financiera usa los resultados precalculados sin mostrar el bloque de evaluación anterior.

## Archivos y privacidad

- `public/data/analysis/`: encuestas publicadas y recursos visuales autorizados.
- `data/private/analysis/`: siete CSV de evaluación comercial, conservados sin alterar sus contenidos.
- `data/private/prediction/`: CSV de condiciones, tarifas, inversión, configuración de entradas y archivos heredados de demostración.
- `src/app/api/data/`: lectura validada de CSV privados, con caché desactivada.
- `src/features/prediction/resolver.ts`: valores, procedencia, estado, validación y personalización.
- `src/features/prediction/results.ts`: lectura lógica, búsqueda y validación de los resultados publicados; sin fórmulas financieras.
- `src/utils/financial/engine.ts`: inversión, utilidad, préstamo, caja, VAN y TIR.
- `src/styles/`: estilos separados y colores de marca.

En producción alojada, `src/proxy.ts` protege la aplicación y la API mediante autenticación HTTP Basic. Configura `ALBA_AUTH_USER` y `ALBA_AUTH_PASSWORD` en el servidor, usa HTTPS y arranca con `next start`. Si faltan credenciales, responde 503; sin autorización, 401. No publiques los archivos privados ni uses `ALBA_LOCAL_ONLY=1` en un alojamiento accesible por red. Esa variable se reserva al lanzador local que enlaza 127.0.0.1. El modo de desarrollo también está destinado exclusivamente al uso local.

Se mantienen noindex, nofollow y robots. SEO no sustituye el control de acceso. No se ha realizado ningún despliegue.

## Documentación

- [Predicción visual con resultados precalculados](docs/commercial-prediction.md).
- [Simulador documental y UX V2](docs/simulator-v2.md).
- [Fórmulas financieras y límites](docs/financial-formulas.md).
- [Actualizar y desplegar](docs/update-and-deploy.md).
- [Contrato de encuestas](docs/csv-schema.md).
- [Auditoría, brechas y metodología del informe estratégico](docs/strategic-report-audit.md).
- [Inventario de CSV inspeccionados](docs/strategic-csv-inventory.md).
- [Entrega técnica del informe estratégico](docs/strategic-report-delivery.md).

Las pruebas de navegador usan Edge instalado en Windows y viewports de 1440, 820 y 390 px. En otro entorno configura `BROWSER_CHANNEL=chromium` e instala Chromium para Playwright. `TEST_BASE_URL` permite verificar un servidor existente. Las capturas quedan en `test-results/`.

El generador de demostración heredado no se ejecuta automáticamente. No lo utilices sobre datos reales ni para publicar información comercial.
