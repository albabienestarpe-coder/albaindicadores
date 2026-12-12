# Fórmulas del modelo financiero

El motor puro `src/utils/financial/engine.ts` se reutiliza mediante `features/prediction/model.ts`. El resolver mantiene las fuentes y los valores pendientes. Ningún resultado financiero se muestra mientras falten parámetros indispensables o reglas del escenario.

## Demanda, mezcla y capacidad

- Participaciones de paquetes: deben sumar 100 %. Cada una debe estar entre 0 y 100.
- Ticket ponderado = suma de precio de cada paquete × participación.
- Duración ponderada = suma de duración × participación.
- Precio por minuto de un paquete = precio / minutos positivos.
- Si los precios incluyen IGV, el ingreso neto unitario es ticket / (1 + IGV). Si están excluidos, el ticket es ingreso neto.
- Demanda diaria del mes m = tráfico frente al módulo × conversión / 100 × factor de escenario × (1 + crecimiento / 100)^(m−1) × (precio neto / precio neto documental de referencia)^elasticidad.
- La demanda se limita al tráfico disponible bajo el supuesto de una sesión por persona; un multiplicador no crea compradores fuera de esa base. La elasticidad solo se activa si el usuario proporciona un valor entre −5 y 0. Sin ella, el precio no cambia la demanda. El factor de escenario vacío representa el escenario base, sin aumento ni reducción de demanda.
- Ciclos completos por sillón y día = floor(horas × 60 / (duración ponderada + preparación)).
- Capacidad diaria = ciclos × sillones × disponibilidad / 100.
- Sesiones atendidas = min(demanda diaria, capacidad diaria) × días.
- Demanda no atendida = max(0, demanda diaria − capacidad diaria) × días.
- Ocupación = sesiones / capacidad mensual × 100. Si no hay capacidad, la ocupación operativa es cero; una ocupación requerida sin denominador es no calculable.

Las cantidades fraccionarias representan volúmenes esperados en escenarios. La necesidad mínima de sesiones para una meta se redondea al siguiente servicio entero. La parte entera de los ciclos es una restricción de operación, no un redondeo monetario. Se asume una sesión por comprador. No hay repetición, estacionalidad ni conversión inferida de encuestas.

La afluencia total del mall es contexto, no tráfico frente al módulo. Solo se normalizan periodos confirmados. Una capacidad física observada genera advertencia cuando la cantidad seleccionada la supera. La viabilidad de una meta también revisa la capacidad física estimada si está disponible; no confirma por sí sola un plano.

## Condiciones comerciales

Se selecciona un único módulo por `(mall_id, modulo_id)`. Las condiciones se leen desde sus columnas originales. La cotización permanece por confirmar y el usuario revisa las reglas utilizadas.

- Renta mínima reajustada = renta base × (1 + incremento anual)^floor(meses transcurridos / 12) × (1 + IPC por periodo)^floor(meses transcurridos / duración del periodo).
- Renta variable = ingresos netos × renta_variable_pct / 100.
- Regla máximo: max(renta mínima, renta variable). Regla aditiva: renta mínima + renta variable. El usuario debe seleccionar la regla.
- Gastos comunes y promoción = base seleccionada × sus porcentajes documentados. La base puede ser renta mínima, renta aplicada o ventas; no se presume una base contractual ausente del CSV.
- Rentas adicionales del año = rentas_anuales − 12. Su gasto se provisiona mensualmente: renta mínima reajustada × rentas adicionales / 12. El efectivo correspondiente se paga al cierre de cada año de operación. Este calendario es un supuesto explícito que debe contrastarse con el contrato. Si el contrato documenta menos de 12 rentas, se exige otra regla y no se calcula silenciosamente.
- El IPC y el incremento anual se aplican acumulativamente. El usuario debe revisar esta regla; el CSV no documenta si se sustituyen entre sí. No se inventa un valor de IPC: se exige el porcentaje o un cero explícito.
- El mes de inicio identifica el calendario del escenario; el año de operación se cuenta desde ese mes.

Los valores de renta que incluyen IGV se convierten a su base neta antes de calcular gastos. Si el IGV se considera costo no recuperable, se incorpora a los cargos; si se asume crédito en el mismo mes, se usa el gasto neto y se neutraliza ese IGV de caja en ese mes. No se reconstruye una liquidación tributaria, créditos por inversión ni saldos de IGV.

## Inversión inicial

- Costo de sillones = cantidad seleccionada × costo unitario documental × tipo de cambio cuando la moneda es USD. En PEN no se vuelve a convertir.
- Activos depreciables del escenario = sillones + importación/transporte + tributos de importación + acondicionamiento + equipamiento adicional/otros capex.
- Depósito de garantía = renta mínima nominal × meses de depósito documentados.
- Fianza: se separan el costo inicial de emisión y el respaldo en efectivo ingresados por el usuario; los meses de cobertura documentados no se confunden con ese desembolso.
- Pie de ingreso = renta base × meses documentados. El usuario indica si es anticipo de renta o derecho de ingreso.
- Si es anticipo, se incluye en el desembolso inicial y se acredita contra los primeros pagos de renta, sin descontar dos veces el gasto. Si es derecho de ingreso, se amortiza durante el contrato.
- Reserva de capital = meses de reserva documentados × (gastos operativos fijos + cargos comerciales fijos del primer mes). Es una reserva prudente; puede incluir provisiones de rentas adicionales y no pretende sustituir un presupuesto de tesorería.
- Capital de trabajo total = reserva calculada + capital adicional ingresado.
- Inversión total = activos + garantía o fianza en efectivo + capital de trabajo total + pie de ingreso + revisión del proyecto.
- Capital propio = inversión total − préstamo. El préstamo no puede superar la inversión.

No se multiplican automáticamente los sillones por todas las islas del plan: cada escenario corresponde al módulo seleccionado. La garantía y el capital de trabajo no se liberan automáticamente al cierre, ni se añade un valor de venta de activos.

## Ganancia y caja

- Ingresos = sesiones atendidas × precio neto ponderado.
- Variables = sesiones × costo variable por sesión + ingresos × comisión de pago / 100.
- Excedente operativo = ingresos − gastos operativos − cargos comerciales − variables.
- Depreciación = activos depreciables / vida útil en meses, hasta agotar esa vida; si corresponde, se añade amortización del derecho de ingreso y del costo de emisión de la fianza durante el contrato.
- Antes de impuestos = excedente operativo − depreciación − intereses.
- Impuesto = max(0, antes de impuestos) × tasa ingresada / 100.
- Utilidad neta = antes de impuestos − impuesto.
- Caja = utilidad neta + depreciación − principal de préstamo + ajuste entre gastos comerciales devengados y pagos efectivos.
- El ajuste comercial suma la provisión no pagada de rentas adicionales y el anticipo aplicado, y descuenta el pago anual adicional cuando corresponde.
- Utilidad acumulada = suma de utilidades de cada mes; no resta la inversión inicial.
- Caja acumulada después de inversión = −capital propio + suma de caja mensual.

Los gastos operativos del usuario son importes finales mensuales; no se les infiere un tratamiento tributario ausente. La comisión se calcula sobre ingresos netos en este modelo. El costo variable por sesión no debe duplicar consumibles ya incluidos como gasto mensual.

El préstamo usa cuota fija, tasa mensual nominal = tasa anual / 12, separando intereses y principal. Después del vencimiento no cobra nuevas cuotas. Los intereses mensuales adicionales son una entrada separada, para obligaciones no representadas por ese préstamo; no deben duplicarlo.

## Equilibrio y modo de meta

El modelo evalúa la utilidad neta del primer mes a diferentes cantidades de sesiones, manteniendo las reglas no lineales de alquiler y cargos. Busca por bisección la menor cantidad que alcanza la meta y la redondea al servicio entero siguiente. La meta cero es el punto de equilibrio contable. Si no se encuentra un punto finito en el rango admitido, se muestra como no alcanzable.

- Sesiones diarias necesarias = sesiones mensuales necesarias / días de atención.
- Conversión mínima = sesiones diarias necesarias / tráfico diario × 100. Sin tráfico positivo no es calculable.
- Ocupación requerida = sesiones necesarias / capacidad mensual × 100; puede superar 100 %.
- Sillones necesarios = ceil(sesiones diarias necesarias / capacidad diaria de un sillón). Sin capacidad unitaria positiva, no es calculable.
- Viabilidad condicionada = la meta cabe en capacidad operativa, tráfico disponible y capacidad física estimada si existe. No prueba demanda real.

El modo de meta no requiere conversión ni crecimiento. El objetivo es una utilidad neta mensual del primer mes, no una meta de caja ni utilidad acumulada.

## Evaluación

- Margen neto = utilidad / ingresos × 100, sin calcular si los ingresos son cero.
- ROI contable = utilidad acumulada / inversión total × 100, para el horizonte seleccionado. Con deuda, el numerador incluye intereses; no equivale a retorno de un proyecto sin financiamiento.
- Recuperación = primer cruce de la caja acumulada a cero; se interpola linealmente dentro del mes. No se extrapola fuera del horizonte. Si el capital propio es cero, el plazo es cero, aunque exista deuda.
- VAN del inversionista = valor presente de −capital propio y caja mensual, usando tasa mensual efectiva `(1 + tasa anual)^(1/12) − 1`. No se muestra VAN sin tasa proporcionada.
- TIR = tasa mensual que hace VAN cero y se anualiza con `(1 + tasa mensual)^12 − 1`. Solo se resuelve para flujos convencionales; si no corresponde, se muestra no calculable.

Los flujos se consideran al cierre de cada mes. Se conserva precisión interna y se redondea al presentar. No se aceptan resultados NaN o infinitos.

## Sensibilidad, comparación y riesgo

Sensibilidad explora intervalos del usuario; no afirma un precio óptimo ni introduce elasticidad ficticia. El ranking excluye módulos incompletos y usa un mismo horizonte; no rellena costos con datos de otra sede.

Monte Carlo requiere distribución triangular de conversión mínima, más probable y máxima, justificación y activación explícita. Solo cambia la conversión, manteniendo condiciones, costos y capacidad. Utilidad positiva y pérdida son proporciones de utilidades acumuladas > 0 o < 0. Recuperación es caja final ≥ 0; no necesariamente coincide con el primer cruce de recuperación. La meta acumulada es opcional. Los percentiles e histogramas describen las simulaciones condicionadas, no probabilidades empíricas de éxito.
