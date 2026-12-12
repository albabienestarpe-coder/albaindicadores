# Fórmulas, variables y CSV de Alba Bienestar

## Alcance

El concepto, las notas 4–5 y las preferencias visuales permanecen en Branding. No participan en el puntaje para seleccionar sedes. El consolidado y la selección comparan desempeño comercial y económico. Las conclusiones se derivan de esos resultados y explicitan la información pendiente.

Los CSV activos conservan sus datos. Hay dos plantillas completas en `data/imports/prediction`: gastos por módulo y entradas/criterios globales. Contienen las filas existentes y columnas nuevas vacías, sin cifras ilustrativas activadas. Completa las plantillas, conserva los identificadores y reemplaza los archivos activos correspondientes. Recarga la aplicación para leer los cambios. Las ediciones manuales de una sesión prevalecen sobre los valores precargados hasta recargar.

## 1. Variables mínimas por alternativa

Archivo activo: `public/data/prediction/gastos_prediccion.csv`. Una fila por combinación `mall_id` y `modulo_id`.

- `mall_id`: identificador del centro, ya disponible. ARE, BEL, CHI, CAJ, COM, HUA y TRU. Trujillo se conserva en datos, pero no entra al informe de seis sedes.
- `modulo_id`: alternativa concreta, ya disponible. Cajamarca tiene M-03 y M-08A; sus condiciones no se mezclan.
- `gasto_inicial`: inversión total en soles, incluido el desembolso inicial que corresponda. No es el parcial ni el nominal de una carta fianza.
- `gasto_mensual`: gasto mensual total en soles bajo el escenario. Define de manera consistente los conceptos incluidos. No se vuelve a sumar alquiler ni componentes documentados.
- `trafico_frente_diario`: personas que pasan frente al módulo en un día.
- `conversion_pago`: porcentaje estimado de esas personas que compraría una sesión. Escribe 10 para 10 %, sin el símbolo. No es la intención de encuesta ni el tipo de cambio del dólar.
- `dias_mes`: días de atención al mes, entero entre 1 y 31.

Los cinco importes/datos a completar son gasto inicial, gasto mensual, tráfico, conversión y días. Los identificadores ya están en la plantilla.

Opciones de proyección en la misma fila:

- `plan_referencia`: nombre exacto del plan de `tarifas_propuestas.csv`: Calma, Conexión o Alba. La tarifa y duración se leen de ese archivo; no se duplican. Si está vacío se conserva el paquete predeterminado existente.
- `crecimiento_mensual`: porcentaje de variación mensual de clientes; 0 indica escenario constante. Si falta, el escenario simple comienza con 0 explícito.
- `mes_inicio`: AAAA-MM. Si falta se usa el mes actual de Lima.
- `horizonte_meses`: 1, 2, 3, 6, 12 o 24. Por defecto 12. Comparar usando el mismo horizonte, inicio y paquete de referencia.

Para distinguir un presupuesto de una evaluación contable y una decisión validada:

- `gastos_completos_confirmados`: true solo cuando confirmas que el total contempla todos los conceptos necesarios, incluidos impuestos y depreciación aplicables. No se necesita un desglose para obtener el saldo del presupuesto.
- `depreciacion_mensual_pen`: depreciación ya incluida en el gasto total. Se usa para distinguir utilidad y efectivo; no se suma otra vez como gasto. Vacío significa desconocido. Solo escribe 0 si has confirmado que corresponde, no para omitir un costo aplicable.
- `validacion_operativa_confirmada`: true solo después de validar capacidad, layout y restricciones del módulo.
- `condiciones_comerciales_confirmadas`: true solo después de revisar contrato, cotización, tarifario y discrepancias documentales.

Las confirmaciones CSV se aplican al escenario descrito por esos datos. Si se cambian manualmente importes, demanda, plazo o paquete, se exige revisar nuevamente la alternativa. No se inventan confirmaciones para obtener dos ganadoras.

## 2. Fórmulas del escenario

Símbolos: T = tráfico diario; C = conversión porcentual; D = días al mes; P = tarifa; I = inversión; G = gasto mensual total; H = meses del horizonte.

**Clientes diarios:** `T × C / 100`. Supone una sesión por comprador.

**Sesiones mensuales:** `clientes diarios × D`.

**Ingresos mensuales:** `sesiones mensuales × P`.

**Saldo mensual:** `ingresos mensuales − G`. Solo descuenta los conceptos incluidos en G. Si falta confirmar impuestos o depreciación, no se presenta como utilidad neta contable.

**Rentabilidad sobre ventas o margen (%):** `saldo mensual / ingresos mensuales ×100`. Indica cuánto queda por cada S/100 de ingreso dentro del presupuesto. Si el ingreso es cero no se calcula.

**ROI del horizonte (%):** `suma de resultados mensuales / I ×100`. Indica el retorno contable o presupuestado del periodo sobre la inversión, según su cobertura. Con un escenario constante es `saldo mensual × H / I ×100`. Si I es cero no se calcula. No se debe confundir margen mensual con ROI anual.

**Caja mensual:** en el caso contable básico sin otros ajustes, `utilidad neta + depreciación incluida − amortización de deuda`. El motor mantiene los ajustes configurados. La depreciación no es un pago de efectivo.

**Recuperación:** primer momento en que los flujos acumulados cubren el aporte inicial. Si el flujo es constante, sin préstamo ni otros ajustes, la aproximación es `I / flujo mensual positivo`. Si solo se conoce el saldo del presupuesto, usarlo como flujo es una suposición explícita, no recuperación definitiva. Si no hay flujo positivo no existe una recuperación calculable bajo ese escenario. Si no se recupera dentro del horizonte, se indica el límite del periodo analizado.

**Ventas para cubrir el presupuesto mensual:** `redondear hacia arriba(G / P)`, si G se supone constante. El punto de equilibrio general con costos variables usa `costos fijos / (precio − costo variable por sesión)`. No se debe aplicar G/P como un punto de equilibrio contractual exacto si el alquiler o los costos cambian con las ventas. [Referencia de punto de equilibrio, SBA](https://www.sba.gov/counseling/plan-your-business/).

Con crecimiento distinto de cero se utiliza la proyección mensual del motor, no se multiplica sin más el primer resultado por H. El modelo limita compradores al tráfico diario configurado y no estima capacidad física con los cinco datos mínimos.

## 3. Qué significa el porcentaje de viabilidad

No es una probabilidad de éxito ni existe aquí un porcentaje universal certificado. La propuesta implementada es **cumplimiento de metas económicas**. Las metas las decide el usuario y se declaran en CSV; no se rellenan con umbrales arbitrarios.

Tres comprobaciones:

1. Margen del escenario ≥ margen mínimo.
2. ROI del horizonte ≥ ROI objetivo del mismo horizonte.
3. Recuperación ≤ plazo máximo elegido.

`Cumplimiento (%) = número de metas cumplidas / 3 ×100`.

Tres cumplidas: 100 %. Dos: 66,67 %. Una: 33,33 %. Ninguna: 0 %. Esto significa cumplimiento de esas tres metas, no esa probabilidad de que el negocio funcione. La operación y los documentos se validan por separado.

Si falta una meta o no puede evaluarse un resultado, el porcentaje permanece pendiente; no se redistribuyen pesos ni se sustituye por cero. Si no hay recuperación dentro del horizonte y el plazo máximo está dentro de ese horizonte, esa meta no se cumple. Si el plazo máximo es mayor que el horizonte analizado, falta información para decidir sobre ese plazo.

Las tres comprobaciones tienen el mismo peso en este índice propuesto. Los valores con estado `propuesto` permiten revisar el ejemplo, pero no habilitan una recomendación definitiva. Usa estado `confirmado` solamente después de validar las reglas elegidas.

## 4. Criterios globales en el CSV existente

Archivo activo: `data/private/prediction/entradas_simulador.csv`. Conserva sus columnas `campo,unidad,valor,estado` y sus filas anteriores. La plantilla ya agrega estas seis filas vacías:

- `peso_comercial_pct`: importancia relativa de la dimensión comercial en el puntaje. Ejemplo propuesto: 40.
- `peso_economico_pct`: importancia relativa de la dimensión económica. Ejemplo propuesto: 60.
- `intencion_minima_pct`: intención positiva mínima requerida según la encuesta regular. Ejemplo propuesto: 50. El resultado real de la encuesta se calcula de los CSV de encuesta; no hay que volver a introducirlo.
- `roi_objetivo_pct`: meta de ROI para el horizonte común. Ejemplo propuesto: 30. Se utiliza tanto para comprobar la meta económica como para normalizar el puntaje; no se duplica como otra variable.
- `margen_minimo_pct`: margen mínimo del escenario. Ejemplo propuesto: 20.
- `recuperacion_max_meses`: plazo máximo aceptado. Ejemplo propuesto: 12.

Fragmento ilustrativo para esas filas, no valores activos ni criterios aprobados:

```csv
campo,unidad,valor,estado
peso_comercial_pct,%,40,propuesto
peso_economico_pct,%,60,propuesto
intencion_minima_pct,%,50,propuesto
roi_objetivo_pct,% del horizonte,30,propuesto
margen_minimo_pct,%,20,propuesto
recuperacion_max_meses,meses,12,propuesto
```

No sustituyas todo el archivo por ese fragmento: usa la plantilla completa. Cambiar el estado de las seis filas a `confirmado` acepta expresamente esos criterios. La interfaz precarga la política cuando no hay modificaciones manuales de sesión.

## 5. Ejemplo numérico completo

La tarifa propuesta Calma, S/12 por 15 minutos, sí está en el CSV y tiene estado hipótesis. Los totales de gastos están vacíos en las ocho filas actuales: no hay una rentabilidad observada y confirmada que pueda declararse como real. El siguiente presupuesto de Arequipa / M-952 es ilustrativo; no reemplaza una cotización ni datos de ventas.

- I = S/300 000, supuesto de inversión total.
- G = S/10 000, supuesto de gasto mensual.
- T = 500 personas diarias, supuesto de tráfico frente al módulo.
- C = 10 %, supuesto de compra.
- D = 30 días de atención.
- P = S/12, tarifa propuesta documentada.
- H = 12 meses; crecimiento 0 %.

Resultados:

- Clientes diarios: `500 ×10/100 = 50`.
- Sesiones mensuales: `50 ×30 = 1 500`.
- Ingresos: `1 500 ×12 = S/18 000`.
- Saldo: `18 000 −10 000 = S/8 000`.
- Margen: `8 000 /18 000 ×100 = 44,44 %`.
- Saldo acumulado en 12 meses: `8 000 ×12 = S/96 000`.
- ROI presupuestado en 12 meses: `96 000 /300 000 ×100 = 32 %`.
- Recuperación lineal, solo suponiendo que S/8 000 es flujo mensual constante: `300 000 /8 000 = 37,5 meses`. Es una extrapolación, no una recuperación ocurrida dentro del horizonte de 12 meses. El simulador indica «No en 12 meses».
- Ventas para cubrir G constante: `techo(10 000 /12) = 834 sesiones/mes`.

Con las metas ilustrativas de margen 20 %, ROI 30 % y recuperación máxima 12 meses: se cumplen margen y ROI, pero no recuperación. Resultado: **66,67 % de cumplimiento**. La conclusión es «genera saldo positivo, pero no cumple las tres metas económicas», no «tiene 66,67 % de probabilidad de funcionar».

## 6. Ejemplo de selección de sedes

Dato comercial real disponible: intención positiva de Arequipa = `211 /266 ×100 = 79,32 %`, de `intencion_consumo.csv`, grupo intención.

Normalización económica: `E = limitar(ROI / ROI objetivo ×100, 0, 100)`.

Puntaje: `(peso comercial × intención positiva + peso económico × E) / suma de pesos`.

Con el presupuesto ilustrativo anterior y pesos propuestos 40/60:

- E = `mínimo(100, 32/30 ×100) = 100`.
- Puntaje = `(40 ×79,32 +60 ×100)/100 = 91,73 puntos sobre 100`.

Aunque el puntaje resulte alto, **esa alternativa no se selecciona** si incumple la recuperación máxima u otro filtro obligatorio. Primero se filtra por viabilidad y validación, después se ordenan las elegibles y se eligen hasta dos sedes distintas. No se compensan pérdidas con aceptación comercial, no entran concepto ni diseño y no se rompen empates arbitrariamente. Sin dos sedes elegibles o sin datos suficientes, la recomendación queda pendiente.

## 7. Capacidad operativa, solo si se desea evaluar

No es necesaria para calcular el margen del presupuesto, pero sí puede limitar la demanda atendible en una operación real. Requiere datos adicionales:

`Capacidad diaria = sillones × piso(horas diarias ×60 /(duración por sesión + limpieza entre sesiones)) × disponibilidad/100`.

Los sillones ya están documentados (7 por módulo). Duración se obtiene del plan; horas, limpieza y disponibilidad efectiva necesitan confirmación. Ejemplo exclusivamente ilustrativo: 7 sillones, 8 horas, sesiones de 15 minutos, limpieza de 3 minutos y disponibilidad 100 % → `7 ×piso(480/18) = 182 sesiones/día`. No calcula probabilidades de ocupación simultánea ni confirma el aforo del local. No se agregaron campos obligatorios al escenario simple.

## 8. Conclusiones

Sí: se basan en los puntos anteriores. Deben identificar la evidencia comercial, el resultado económico, las metas cumplidas e incumplidas y la información pendiente. No deben presentar un presupuesto como hecho observado ni una puntuación como garantía de éxito.
