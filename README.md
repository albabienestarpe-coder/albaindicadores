# Alba Bienestar · estudio de mercado

Aplicación del informe actual de Alba Bienestar. Conserva el objetivo, las evaluaciones del estudio, la comparación de indicadores, los resultados financieros precalculados y los resultados por paquete. No utiliza bases de datos ni motores de simulación financiera.

## Navegación

1. Objetivo del informe.

**Analizando Datos**

2. Evaluación de inteligencia comercial.
3. Evaluación de branding e identidad visual.
4. Comparación de indicadores por sede.

**Prediciendo datos**

5. Evaluación de rentabilidad y viabilidad económica.
6. Consolidado general y comparativo de sedes.
7. Resultado por paquete.

El mapa de Perú permite elegir las sedes. Las evaluaciones individuales y los paquetes utilizan una selección única; las comparaciones admiten varias sedes. Comas y Bellavista permanecen independientes. Se conservan las imágenes originales de las ocho preguntas de branding.

## Fuentes actuales

- `public/data/analysis/`: siete CSV del estudio de mercado.
- `public/data/prediction/resultados_rentabilidad.csv`: 63 combinaciones y tres periodos.
- `public/data/prediction/resultados_paquetes.csv`: resultados por sede, periodo y paquete.
- `public/data/manifest.csv`: catálogo de las siete encuestas.

Los CSV de datos actuales se conservan sin modificaciones. El informe busca los resultados financieros publicados; no recalcula ingresos, gastos, capital o recuperación. La comparación del estudio promedia porcentajes por alternativa con igual peso para cada sede y muestra empates y datos faltantes.

## Ejecutar

```sh
npm ci
npm run dev
```

Abre http://127.0.0.1:3000. Para una vista de producción exclusivamente local, usa `npm run build` y `npm start`.

```sh
npm run lint
npm run typecheck
npm test
npm run test:browser
npm run build
```

Las pruebas de navegador usan Edge instalado en Windows. Se verifican escritorio, tablet y móvil.

## Publicación

El informe y sus CSV son públicos, sin usuario ni contraseña. Vercel publica desde main con npm run build. No se requieren variables de autenticación.

## Documentación

- [CSV y columnas vigentes](docs/csv-schema.md).
- [Cómo se muestran los resultados](docs/commercial-prediction.md).
- [Publicación](docs/update-and-deploy.md).
- [Fuentes del mapa](docs/map-sources.md).
