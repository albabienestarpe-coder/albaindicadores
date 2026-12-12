# Contrato de datos CSV

## Reglas generales

CSV UTF-8 (con o sin BOM), coma como delimitador, punto decimal y encabezados exactos. Las comas en textos requieren comillas dobles. No incluir separadores de miles, símbolos monetarios en valores numéricos, filas de totales, datos personales ni comentarios. Papa Parse detecta números, booleanos y vacíos (`null`). Una celda numérica requerida vacía es un error, nunca cero implícito.

Las ciudades se descubren de la columna `ciudad` en los datasets, sin lista fija. Usa exactamente el mismo nombre en todos los archivos, sin espacios adicionales. Una nueva ciudad debe tener sus indicadores, categorías y parámetros correspondientes para mostrar un estudio completo.

## Catálogo `public/data/manifest.csv`

| Columna | Requerida | Descripción                                                    |
| ------- | --------- | -------------------------------------------------------------- |
| id      | Sí        | Identificador único del dataset utilizado por las vistas       |
| ruta    | Sí        | Ruta relativa a `public/data/`, en `analysis/` o `prediction/` |
| version | Sí        | Versión de los datos; actualizar al reemplazar el archivo      |
| modo    | Sí        | `demo` o `real`                                                |
| fuente  | Sí        | Fuente autorizada visible en los gráficos                      |

```csv
id,ruta,version,modo,fuente
indicadores_regionales,analysis/indicadores_regionales.csv,2026-12-01,real,Estudio agregado autorizado
```

Se admiten rutas como `analysis/nombre.csv`: letras minúsculas, números, guion y guion bajo. No se admiten URLs externas, subdirectorios adicionales ni rutas ascendentes. Cada archivo debe tener registros; un archivo con solo encabezados genera un mensaje de error. Para representar información pendiente usa una fila de estado explícito como en segmentación.

El análisis carga exclusivamente las entradas `analysis/` del catálogo y muestra el modo de esos archivos. Sus nueve entradas están marcadas como `real`, con fuente del estudio y versiones derivadas del contenido. Los CSV de predicción permanecen en modo `demo`; no intervienen en los indicadores, filtros ni gráficos del análisis. Para cambiar de modo, actualiza los datos y su metadata; no basta con ocultar el aviso.

La columna `ciudad` actúa como **identificador exacto de sede**. Lima Bellavista y Lima Comas se conservan separadas en filtros, bases, conteos y comparaciones. Para facilitar la navegación se agrupan las etiquetas por prefijos de palabras compartidos (Lima), sin sumar sus resultados ni usar geocodificación. Una etiqueta con espacios sin otra sede que comparta el prefijo se conserva completa. Si futuras sedes requieren otra jerarquía geográfica, debe incorporarse una columna explícita; el agrupador actual es solo de etiquetas.

## Indicadores regionales

`indicadores_regionales.csv`: `ciudad,indicador,valor,unidad`.

| indicador  | unidad     | Interpretación                             |
| ---------- | ---------- | ------------------------------------------ |
| registros  | respuestas | Total de registros del estudio             |
| validas    | respuestas | Total de respuestas válidas                |
| interes    | porcentaje | Interés declarado, entre 0 y 100           |
| aceptacion | porcentaje | Aceptación declarada de la propuesta       |
| precio     | PEN        | Precio preferido; no precio óptimo probado |
| duracion   | minutos    | Duración preferida                         |

Una fila por ciudad e indicador. Los valores deben ser finitos y no negativos. La preparación en Python debe garantizar coherencia entre registros, bases y respuestas válidas, y ausencia de duplicados.

## Distribuciones categóricas

Columnas comunes: `ciudad,grupo,categoria,conteo,base`. Porcentaje = `100 × conteo / base`, redondeado a un decimal. `base` es el número de respuestas válidas a esa pregunta, no necesariamente al estudio completo. `conteo` debe estar entre 0 y base, y base debe ser positiva. Todas las categorías deben estar presentes, incluidas las de cero respuestas.

| Dataset                   | Grupos usados                                                                               |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| comportamiento_consumidor | `frecuencia`, `permanencia`, `motivo`, `estres`, `momento`, `factores`                      |
| preferencias_precios      | `precio`                                                                                    |
| preferencias_duracion     | `duracion`                                                                                  |
| intencion_consumo         | `intencion`                                                                                 |
| preferencias_diseno       | `identidad`, `logo`, `sillon`, `isla`, `cantidad`, `distribucion`, `elementos`, `ubicacion` |
| voz_consumidor            | `necesidades`, `expectativas`, `fidelizacion`                                               |

`unidad` y `seleccion_multiple` son metadatos opcionales. Las menciones cualitativas pueden superar el 100 % sumadas porque una persona puede mencionar más de un tema. El gráfico muestra el porcentaje de la base de personas que mencionó cada tema, no porcentajes sobre la suma de menciones.

`intencion_consumo` contiene preguntas independientes: `interes`, `intencion`, `aceptacion` y `diferenciacion`. Cada una usa su propia base y se representa por separado. No se requiere un orden de filas: la intención y el interés positivos suman los conteos de «Definitivamente sí» y «Probablemente sí» por su etiqueta y dividen entre la base de esa pregunta. Las escalas numéricas se conservan como tales, sin inventar significados para sus extremos. La referencia adicional de aceptación del concepto muestra explícitamente cuándo usa valoraciones 4 y 5.

Los grupos y las categorías se descubren del CSV. Un grupo nuevo aparece con un título derivado de su identificador; las categorías nuevas y las de conteo cero se conservan. Los valores de los gráficos mantienen precisión completa y se redondean solo al presentar. Los detalles y exportaciones incluyen la base por alternativa. Si hay bases distintas dentro de una pregunta, no se genera un porcentaje agregado ni un donut que normalice artificialmente las respuestas.

## Preferencias conjuntas de paquetes

`preferencias_paquetes.csv`: `ciudad,grupo,categoria,conteo,base,precio,duracion`. Una fila por alternativa, incluso si su conteo es cero. **Precio y duración pueden estar vacíos o ser no numéricos** para respuestas abiertas o «Ninguna de las alternativas». Se conserva `categoria` como etiqueta y se representa la distribución completa mediante barras; no se convierten vacíos a cero ni se eliminan de la base. Los indicadores de precio/duración no numéricos también se conservan como texto y se excluyen de comparaciones numéricas, indicando el motivo en el detalle.

Los conteos deben provenir del cruce real del estudio. No multiplicar distribuciones marginales para fabricar un cruce. La preferencia más frecuente del resumen se obtiene de los conteos del CSV, conserva alternativas abiertas e informa empates mostrando sus etiquetas.

## Segmentación

`segmentacion.csv`: `ciudad,categoria,conteo,base,estado`.

Usa `estado=pendiente` y conteo cero cuando aún no exista clustering. La interfaz actual mantiene la segmentación pendiente: cambiar una etiqueta a `disponible` no acredita que el modelo haya sido validado. La habilitación futura requiere identificar y validar el modelo, sus variables y su método; no se infieren perfiles a partir de otras preguntas.

## Parámetros regionales

`parametros_regionales.csv`: `ciudad,centro_comercial,visitantes_diarios,transeuntes_diarios,conversion`.

Una fila por ciudad y centro comercial. Visitantes y transeúntes son personas por día; conversión está en porcentaje (3 significa 3 %). Transeúntes no puede superar visitantes. Cada valor debe tener una fuente o estar identificado como supuesto. La ciudad usa inicialmente el primer centro del CSV; el panel permite elegir otro. El ranking compara el primer centro de cada ciudad con costos comunes editados.

Se pueden añadir columnas opcionales con los nombres del tipo `Inputs` de `src/utils/financial/engine.ts`: por ejemplo `price`, `duration`, `chairs`, `rent`, `staff`, `chairCost`, `months`. Se aplican al iniciar el escenario de la ciudad; los campos ausentes usan valores de demostración editables de `defaults`. Antes de una evaluación real completa todos los supuestos pertinentes. Al cambiar de centro se actualizan visitantes, transeúntes y conversión; los demás parámetros comerciales conservan los valores del usuario.

## Modelo y sensibilidad

- `modelos_predictivos.csv`: `ciudad,modelo,estado`. Catálogo descriptivo para futuras versiones; no ejecuta modelos arbitrarios ni declara probabilidades. El motor actual es un simulador determinista, no un modelo aprendido.
- `sensibilidad_precios.csv`: `ciudad,precio_referencia,elasticidad`. Precio de referencia positivo. Elasticidad vacía significa que no hay un modelo: el precio no cambia automáticamente la demanda. Un coeficiente disponible debe estar entre −5 y 0, provenir de evidencia o declararse como supuesto; se carga al iniciar el escenario y puede editarse. No se estima elasticidad a partir de porcentajes de preferencia.

## Validación y sustitución

El lector comprueba encabezados, errores sintácticos, archivo vacío, rutas, duplicados del catálogo, ciudad no vacía y rangos básicos. La validación financiera verifica los parámetros antes de calcular. Los CSV de demostración se validan también mediante pruebas unitarias. El pipeline de Python debe verificar la integridad estadística, coherencia de bases, cruces, orden de categorías, duplicados y autorización para publicar.

Cambiar la estructura o los IDs requiere actualizar el contrato y el adaptador. **Agregar filas de otra ciudad o reemplazar valores dentro de este contrato no requiere cambiar componentes.**
