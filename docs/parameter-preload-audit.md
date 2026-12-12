# Auditoría de CSV y precarga por sede

Se revisaron los 24 archivos CSV de datos y el manifiesto: encabezados, filas, tipos, valores presentes y relación con ciudad, centro y módulo. No se modificaron los CSV.

## Qué se carga en el simulador

| Archivo | Información reutilizada |
| --- | --- |
| condiciones_comerciales.csv | Renta mínima y variable, gastos comunes, promoción, rentas anuales, incremento, IPC contractual, plazo, garantías, pie, revisión, IGV incluido/excluido y vigencia del módulo. |
| tarifas_propuestas.csv | Precio, duración y nombre de cada paquete. |
| parametros_inversion.csv | Costo y moneda del sillón, plan por isla y reserva de costos fijos. También se aprovecha cualquier campo del formulario que aparezca documentado por su identificador en este archivo. |
| observacion_sedes.csv | Cantidad estimada de sillones del módulo cuando existe correspondencia exacta. Chiclayo M-01 precarga 4 en lugar de los 7 del plan general. Las observaciones sin modulo_id no se asignan por suposición. |
| entradas_simulador.csv | Valores de configuración globales o específicos de sede/módulo, cuando estén completos. Actualmente las 30 filas tienen valor vacío. |
| parametros_regionales.csv | Tráfico frente al módulo, conversión y parámetros operativos/financieros compatibles cuando son datos reales y coinciden con la ubicación. El archivo actual contiene un centro de ejemplo: 700 transeúntes y 3 % no se cargan como hechos de una sede real. |
| preferencias_paquetes.csv | Mezcla inicial estimada únicamente cuando todos los precios y duraciones coinciden exactamente con paquetes comerciales distintos, con bases compatibles. Actualmente no hay correspondencia completa con las tarifas comerciales originales. |

La precedencia es: edición del usuario; dato documentado del módulo; dato del centro/sede; plan general. Dentro de un mismo ámbito se prioriza la entrada explícita del simulador sobre la observación y el plan general. Un valor cero documentado es válido. Un vacío no se interpreta como cero. Si existen contradicciones de igual prioridad, se solicita confirmar el valor. Borrar manualmente un campo lo deja pendiente y no lo vuelve a rellenar de inmediato.

La capa de procedencia se implementa en `parameterSources.ts`; el estado y contador se centralizan en `parameterProgress`. Se admiten claves repetidas de entradas/inversión solo cuando corresponden a ámbitos distintos, sin alterar las cabeceras actuales de los archivos.

## Archivos que aportan contexto, no valores financieros equivalentes

- centros_comerciales.csv: ciudad, centro, afluencia y periodo. Las visitas del mall no son tráfico frente al módulo.
- ubicaciones_comerciales.csv: identificación, superficie y nivel del módulo. Su área no determina por sí sola una cantidad de sillones.
- horarios_afluencia.csv: franjas observadas de alta circulación, no horas completas de operación ni cantidades de visitantes por hora.
- competencia.csv: precios, tiempos, puntos y sillones de otros operadores; no son automáticamente las tarifas ni la capacidad de Alba.
- validaciones_documentales.csv: diferencias y acciones necesarias, no valores resueltos de contrato.
- hipotesis_comerciales.csv: hipótesis pendientes de contraste; no tasas de compra.
- indicadores_regionales.csv e intencion_consumo.csv: bases e intención/interés de encuestas. No sustituyen conversión de pago.
- preferencias_precios.csv y preferencias_duracion.csv: preferencias declaradas, sin inferir automáticamente una mezcla de venta de paquetes diferentes.
- comportamiento_consumidor.csv: hábitos y factores de decisión, sin estimación de tráfico comercial absoluto.
- preferencias_diseno.csv: preferencias de diseño y sillones, no capacidad física confirmada del módulo.
- voz_consumidor.csv y voz_consumidor_detalle.csv: categorías y respuestas; no presupuestos de gastos operativos.
- segmentacion.csv: modelo pendiente, sin parámetros predictivos utilizables.
- sensibilidad_precios.csv: elasticidad vacía; su precio de referencia no se convierte en tarifa de los paquetes.
- modelos_predictivos.csv: identifica un escenario de demostración, no aporta parámetros financieros reales.
- manifest.csv: identifica las fuentes y su modo real/demostración.

## Qué queda realmente pendiente

Con los archivos actuales faltan, entre otros, tráfico frente al módulo y conversión reales, mezcla comercial compatible, horario operativo, días, preparación, disponibilidad, tipo de cambio, presupuestos de inversión adicional y operación, vida útil, tasas fiscales y reglas contractuales no especificadas. Estos valores permanecen editables y pendientes; no se crean cifras para reducir artificialmente el contador.

El panel inicial muestra solo campos obligatorios vacíos o inválidos. Un campo permanece visible mientras se escribe para evitar perder el foco; al salir de él pasa a Configuración avanzada. Los datos precargados se enumeran con valor y archivo de origen, y pueden editarse. Restaurar recupera la mejor fuente documental de la sede actual.

## Validación de esta revisión

- 59 pruebas unitarias aprobadas; nueve nuevas verifican fuentes por sede/módulo, prioridad documental, ceros válidos, conflictos, borrado manual, mezcla compatible y contador de pendientes.
- 13 pruebas de navegador del simulador aprobadas en desktop, tablet y móvil. Dos casos avanzados se omiten intencionalmente fuera de desktop.
- TypeScript, ESLint y build de producción correctos.
- CSV conservados sin cambios de contenido.
