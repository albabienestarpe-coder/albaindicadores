# Modelo financiero y límites

Todos los cálculos se ejecutan localmente en `src/utils/financial/engine.ts`; no hay llamadas a servicios financieros. Los resultados son escenarios nominales bajo supuestos del usuario y no asesoría tributaria ni probabilidades validadas.

## Capacidad y demanda

- Ciclos completos por sillón/día = `floor(horas × 60 / (duración + limpieza))`.
- Capacidad diaria equivalente = `ciclos × sillones × disponibilidad / 100`.
- Demanda diaria del mes m = `transeúntes × conversión / 100 × multiplicador × (1 + crecimiento/100)^(m−1) × (precio/precioReferencia)^elasticidad`.
- Sesiones vendidas mensuales = `floor(min(demanda diaria, capacidad diaria) × días)`.
- Ocupación = `sesiones / (capacidad diaria × días) × 100`; cero si no hay capacidad.

Supone una sesión por consumidor, sin repetición, filas de espera, estacionalidad ni efectos de marketing estimados. La disponibilidad es una proporción de capacidad equivalente, no un número adicional de sillones. El crecimiento modifica la demanda, nunca permite exceder la capacidad. Los visitantes totales son contexto y limitan los transeúntes, que son la base de conversión. La preferencia del estudio no se usa como conversión.

Multiplicadores comparativos de demanda: pesimista 0.65, base 1, optimista 1.35. Son **supuestos demostrativos**, no intervalos de confianza. El personalizado permite definir su porcentaje de demanda base. La elasticidad predeterminada es cero. Si el usuario o CSV aporta una elasticidad, el precio de referencia queda fijado al inicio del escenario de la ciudad.

## Resultados mensuales

`Ingresos = sesiones × precio`.

Costos fijos: alquiler, personal, electricidad, mantenimiento, limpieza mensual, publicidad y otros gastos mensuales.

`Costos variables = sesiones × costo variable unitario + ingresos × comisión/100`.

`Resultado antes de impuestos = ingresos − costos fijos − variables − depreciación − intereses`.

`Impuestos = max(0, resultado antes de impuestos) × tasa/100`.

`Utilidad neta = resultado antes de impuestos − impuestos`.

`Flujo al inversionista = utilidad neta + depreciación − principal del préstamo pagado`.

El campo impuestos es una tasa simplificada editable, sin IGV, créditos fiscales, compensación de pérdidas ni régimen tributario automático. El precio se interpreta como ingreso unitario neto de cualquier impuesto indirecto. La depreciación es un gasto contable mensual introducido por el usuario. No consume efectivo y el modelo no calcula vida útil ni valor residual automáticamente. Los gastos totales contables incluyen costos fijos, variables, depreciación e intereses; los impuestos se muestran por separado.

## Inversión y deuda

Inversión total = costo unitario × sillones + infraestructura + instalación + transporte + permisos + publicidad inicial + garantía + capital de trabajo + otros gastos.

Capital del inversionista = inversión total − préstamo recibido. El préstamo no puede superar la inversión. El flujo inicial del inversionista es el negativo de su capital. El capital de trabajo y la garantía no se devuelven automáticamente al final.

Se usa préstamo amortizable a cuota fija, tasa mensual = interés nominal anual / 12. Si la tasa es cero, la cuota es principal / plazo. En cada mes se separa interés del principal y se limita el principal al saldo; después de pagar el préstamo no se siguen cobrando cuotas. No se incluyen comisiones bancarias ni nuevos desembolsos.

## Evaluación

- Utilidad acumulada: suma de utilidades mensuales; no resta la inversión inicial.
- Flujo acumulado después de inversión: `−capital inversionista + suma de flujos mensuales`.
- Margen neto: `utilidad / ingresos × 100`; no calculable si ingresos es cero.
- ROI contable: `utilidad acumulada / inversión total × 100`; no calculable si inversión es cero. Incluye el gasto por intereses y no debe interpretarse como una TIR ni como flujo libre del proyecto sin deuda.
- Punto de equilibrio contable del primer mes: `ceil((fijos + depreciación + intereses) / (precio × (1 − comisión/100) − variable unitario))`. Si la contribución es cero o negativa, no hay un punto finito. Puede superar la capacidad; no se oculta ese resultado.
- Recuperación: primer cruce del flujo acumulado desde negativo a cero o positivo. Se interpola linealmente dentro del mes. «No alcanzada» significa que no se logra dentro del horizonte, sin extrapolar. Si no se aporta capital propio, recuperación es cero; esto no implica que el proyecto carezca de deuda.
- VAN del inversionista: suma descontada de su flujo inicial y flujos mensuales. Tasa mensual efectiva = `(1 + tasa anual/100)^(1/12) − 1`.
- TIR: raíz mensual de VAN = cero, resuelta por bisección para flujos convencionales con desembolso inicial negativo y flujos posteriores no negativos. Anualización = `((1 + TIR mensual)^12 − 1) × 100`. Flujos no convencionales, inversión propia cero o ausencia de raíz se muestran como no calculables. Una TIR negativa puede ser válida.

Los flujos se suponen al cierre de cada mes. No se incluyen reinversiones, inflación, variaciones de capital de trabajo, liquidación de activos ni devolución de garantías. Los horizontes son 1, 2, 3, 6, 12 y 24 meses.

## Riesgo Monte Carlo

Requiere aceptación explícita del usuario y distribución triangular de conversión: mínimo, más probable y máximo, entre 0 y 100, con mínimo < máximo. Las cifras iniciales del formulario son ejemplos; no se ejecutan ni se muestran probabilidades hasta activar y solicitar la simulación.

Se permiten 100–10 000 iteraciones. Solo se varía conversión; se mantienen costos y el resto de supuestos del escenario base. La sensibilidad al precio explícita se conserva. No se modelan correlaciones ni incertidumbre de costos, fallos operativos o demanda histórica.

Utilidad = proporción de iteraciones con utilidad acumulada > 0; pérdida = utilidad < 0; recuperación = flujo final después de inversión ≥ 0; meta = utilidad acumulada ≥ objetivo. P10/P50/P90 son percentiles de utilidad acumulada simulada. La recuperación probabilística se mide al cierre del horizonte; la recuperación determinista es el primer cruce, conceptos que pueden diferir si se incurre en pérdidas posteriores.

Estos porcentajes describen **los escenarios simulados bajo la distribución elegida**, no la posibilidad real de éxito de Alba. Una nueva ejecución produce variaciones de muestreo. Si cambian parámetros se descartan los resultados anteriores para evitar probabilidades desactualizadas.

## Optimización y ranking

La optimización compara 36 combinaciones: precios 10/15/20, duraciones 10/15/20 y sillones 2/3/4/5, manteniendo otros costos constantes. Ordena por utilidad acumulada; no resuelve una optimización universal. Se omiten combinaciones financieramente inválidas. Sin elasticidad, un mayor precio aumenta ingresos sin reducir demanda: el resultado **no demuestra** un precio comercial óptimo.

El ranking mantiene la configuración y costos comunes, aplicando visitantes, transeúntes y conversión del primer centro de cada ciudad. Ordena por utilidad acumulada, ROI o recuperación. Expone inversión y margen, y deja riesgo y probabilidades sin estimar. Antes de comparar inversiones reales, se necesitan costos y distribuciones validados por ubicación; la vista no los inventa.
