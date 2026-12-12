export const indicatorQuestions: Record<string, { id: string; group: string }> =
  {
    interes: { id: "intencion_consumo", group: "interes" },
    aceptacion: { id: "intencion_consumo", group: "intencion" },
    aceptacion_concepto: { id: "intencion_consumo", group: "aceptacion" },
    precio: { id: "preferencias_precios", group: "precio" },
    duracion: { id: "preferencias_duracion", group: "duracion" },
  };
export const analysisHelp: Record<string, string> = {
  registros:
    "Cuenta los registros recibidos en el estudio; permite conocer el tamaño de la muestra.",
  validas:
    "Indica las respuestas válidas de referencia; cada pregunta puede tener una base diferente.",
  registros_concepto:
    "Cuenta los registros del estudio del concepto; su base puede diferir de la del servicio.",
  interes:
    "Muestra quiénes declaran interés en el servicio; no equivale a una compra.",
  aceptacion:
    "Suma la intención de consumir de quienes responden definitivamente sí o probablemente sí.",
  intencion:
    "Muestra cómo se distribuye la intención de consumir, desde respuestas positivas hasta negativas.",
  aceptacion_concepto:
    "Muestra el porcentaje de valoraciones 4 y 5 del concepto, sobre la base de esa pregunta.",
  valoracion_concepto:
    "Muestra cómo se reparten todas las notas del concepto (1 a 5). Cada porcentaje es el número de respuestas de esa nota dividido por la base de la pregunta ×100. No es un promedio ni el resumen de notas 4–5. El CSV no define qué significa cada extremo de la escala; hace falta el cuestionario para interpretarlos como rechazo o aceptación.",
  precio:
    "Muestra las preferencias de precio declaradas; ayuda a explorar alternativas, sin demostrar un precio óptimo.",
  duracion:
    "Muestra cuánto tiempo prefieren dedicar a una sesión; orienta el diseño del servicio.",
  frecuencia:
    "Muestra con qué frecuencia visitan el centro comercial; ayuda a entender sus hábitos.",
  permanencia:
    "Muestra cuánto tiempo permanecen en el centro comercial; ayuda a ubicar oportunidades de consumo.",
  motivo:
    "Muestra por qué visitan el centro comercial; ayuda a contextualizar su experiencia.",
  estres:
    "Muestra con qué frecuencia declaran cansancio o estrés; describe una necesidad percibida.",
  momento: "Muestra cuándo preferirían usar el servicio durante su visita.",
  factores:
    "Muestra qué factores influyen en la compra; ayuda a priorizar la propuesta del servicio.",
  paquete:
    "Compara preferencias conjuntas de precio y duración; no mide conversión comercial.",
  diferenciacion:
    "Muestra la distribución de notas de la pregunta de diferenciación de la propuesta. Cada porcentaje = respuestas de la nota / base de esa pregunta ×100. Es una percepción declarada; el significado exacto de 1 y 5 debe confirmarse con el cuestionario. No demuestra una ventaja competitiva real ni se calcula con las preferencias de logotipo.",
  identidad:
    "Compara las propuestas de identidad visual presentadas en la encuesta. Porcentaje = personas que eligieron cada opción / base de identidad ×100. La opción con más respuestas es la preferida; se conservan los empates. «Opción 1» es el código de una propuesta, no una nota ni el nombre de una marca. Las respuestas ambiguas permanecen en la base.",
  logo: "Compara qué logotipo de los presentados eligió cada persona. Porcentaje = respuestas de cada logotipo / base de la pregunta ×100. Identifica una preferencia entre alternativas; no mide recuerdo, reconocimiento ni comprensión de marca.",
  sillon:
    "Compara los modelos de sillón elegidos entre las propuestas del estudio. Porcentaje = respuestas de cada modelo / base de la pregunta ×100. Mide preferencia declarada; no es una prueba de comodidad, calidad técnica o duración del equipo.",
  isla: "Compara los diseños de isla o módulo comercial presentados. Porcentaje = respuestas de cada diseño / base de la pregunta ×100. Orienta qué propuesta explorar; no valida su costo, construcción ni funcionamiento.",
  cantidad:
    "Compara las alternativas sobre cantidad de sillones. Porcentaje = respuestas de cada alternativa / base de la pregunta ×100. «Opción 4» identifica la cuarta propuesta; no significa cuatro sillones sin consultar su imagen. Expresa preferencia, no capacidad óptima ni aforo permitido.",
  distribucion:
    "Compara las propuestas para distribuir los elementos dentro del espacio. Porcentaje = respuestas de cada distribución / base de la pregunta ×100. Orienta el diseño, pero no certifica accesibilidad, privacidad ni cumplimiento de medidas.",
  elementos:
    "Compara los conjuntos de elementos visuales propuestos para el espacio. Porcentaje = respuestas de cada alternativa / base de la pregunta ×100. El código de opción requiere consultar el material visual para saber qué elementos incluye; no se inventan colores o atributos ausentes del CSV.",
  ubicacion:
    "Compara las alternativas de ubicación del servicio presentadas al encuestado. Porcentaje = respuestas de cada opción / base de la pregunta ×100. La ubicación concreta de cada código se confirma con el material del estudio. No mide tráfico real ni rentabilidad del punto.",
  expectativas:
    "Agrupa lo que esperan del servicio; permite explorar necesidades expresadas en respuestas abiertas.",
  fidelizacion:
    "Agrupa lo que podría motivarlos a volver; no representa una tasa real de retención.",
  necesidades:
    "Agrupa las necesidades mencionadas para orientar mejoras del servicio.",
};
const help: Record<string, string> = {
  "Intención de consumo": analysisHelp.aceptacion,
  "Intención positiva": analysisHelp.aceptacion,
  "Interés en el servicio": analysisHelp.interes,
  "Interés positivo": analysisHelp.interes,
  "Precio preferido": analysisHelp.precio,
  "Duración preferida": analysisHelp.duracion,
  "Respuestas de intención":
    "Cuenta las respuestas válidas de la pregunta de intención; es su denominador, no una cantidad de clientes.",
  "Ganancia neta mensual":
    "Indica lo que queda en el primer mes después de costos, depreciación, intereses e impuestos.",
  "Ganancia acumulada":
    "Suma las utilidades netas del horizonte elegido; no descuenta la inversión inicial.",
  "Inversión inicial":
    "Suma los recursos necesarios para abrir la operación, incluidos sillones e implementación.",
  "Recuperación de inversión":
    "Estima cuándo el flujo acumulado cubre el capital aportado por el inversionista.",
  "Capacidad máxima diaria":
    "Estima cuántas sesiones pueden atenderse al día con los sillones y tiempos configurados.",
  "Sesiones vendidas / mes":
    "Estima sesiones del primer mes, limitadas por la demanda y la capacidad disponible.",
  "Ocupación estimada":
    "Indica qué proporción de la capacidad disponible se utiliza en el primer mes.",
  "Obtener utilidad":
    "Proporción de simulaciones con utilidad acumulada positiva bajo tus supuestos.",
  "Recuperar inversión":
    "Proporción de simulaciones cuyo flujo final cubre el capital del inversionista.",
  "Alcanzar tu meta":
    "Proporción de simulaciones que alcanzan la meta de utilidad acumulada indicada.",
  "Riesgo de pérdidas":
    "Proporción de simulaciones con utilidad acumulada negativa; no es un riesgo validado con ventas reales.",
  "Ingresos brutos":
    "Total generado por las sesiones vendidas antes de descontar gastos.",
  "Costos fijos":
    "Gastos mensuales que el escenario mantiene aunque no se vendan sesiones.",
  "Costos variables + comisiones":
    "Gastos que dependen de las sesiones vendidas y de los ingresos.",
  "Gastos totales contables":
    "Suma costos fijos, variables, depreciación e intereses; los impuestos se muestran por separado.",
  "Impuestos estimados":
    "Aplica la tasa elegida a la utilidad positiva; es un cálculo simplificado.",
  "Depreciación (sin salida de caja)":
    "Representa el desgaste contable de activos; no es un pago de efectivo del mes.",
  Intereses:
    "Costo mensual del préstamo según el saldo y la tasa configurados.",
  "Amortización de deuda":
    "Parte del pago que reduce el capital pendiente del préstamo.",
  "Flujo de caja mensual":
    "Efectivo estimado disponible tras sumar la depreciación a la utilidad y restar el principal de deuda pagado.",
  "Punto de equilibrio contable":
    "Sesiones necesarias en el primer mes para cubrir costos, depreciación e intereses.",
  "ROI contable del proyecto":
    "Relaciona la utilidad acumulada con la inversión total; ayuda a comparar su rendimiento contable.",
  "VAN del inversionista":
    "Valora los flujos futuros a la tasa de descuento elegida y resta el aporte inicial; un valor positivo supera esa exigencia bajo el escenario.",
  "TIR anualizada del inversionista":
    "Tasa anual equivalente que hace que el VAN sea cero; permite comparar el retorno del flujo del inversionista.",
  "Flujo después de inversión":
    "Efectivo acumulado al cierre después de descontar el aporte inicial del inversionista.",
  "Tres escenarios, una decisión informada":
    "Compara la utilidad acumulada al variar la demanda, manteniendo la configuración y los costos.",
  "Cómo evoluciona tu ganancia":
    "Muestra cómo se acumula la utilidad neta mes a mes bajo cada supuesto de demanda.",
  "El camino para recuperar tu inversión":
    "Muestra cuándo el flujo acumulado alcanza cero y recupera el aporte inicial.",
  "De visitantes a sesiones":
    "Relaciona el público potencial con las sesiones estimadas para dimensionar la oportunidad.",
  "Rango simulado de ganancia neta":
    "Resume resultados bajos, centrales y altos de la simulación; no son garantías comerciales.",
  "Configuraciones con mayor utilidad acumulada":
    "Compara combinaciones de precio, duración y sillones bajo los mismos supuestos; no prueba un óptimo de mercado.",
  "Oportunidades regionales bajo los supuestos":
    "Compara la utilidad proyectada por sede con costos comunes; requiere validar los supuestos de cada ubicación.",
};
const predictiveHelp: Record<string, string> = {
  "Cumplimiento de metas económicas":
    "Número de metas cumplidas /3 ×100: margen mínimo, ROI objetivo del horizonte y recuperación dentro del plazo máximo. Las metas se leen de entradas_simulador.csv. Es un índice propuesto de cumplimiento, no una probabilidad de éxito. Si falta información para evaluar alguna meta, el porcentaje queda pendiente.",
  "Saldo mensual estimado":
    "Ingresos del primer mes menos el gasto mensual total ingresado. Es lo que quedaría bajo ese presupuesto; los conceptos que no hayas incluido todavía pueden reducirlo. No se denomina utilidad neta contable sin confirmar su cobertura.",
  "Ingresos mensuales estimados":
    "Personas que pasan al día × porcentaje que compraría /100 × días de atención × tarifa por sesión. Supone una sesión por comprador. La tarifa se toma del paquete seleccionado del CSV.",
  "Clientes estimados por día":
    "Personas que pasan frente al módulo × porcentaje estimado que compraría /100. Es demanda estimada, no una capacidad de atención ni una tasa nacional.",
  "Retorno del escenario":
    "Saldo acumulado del horizonte / inversión total ×100. Compara los ingresos y el presupuesto que ingresaste; si faltan conceptos de gasto, no es un ROI neto contable confirmado.",
  "Margen del escenario":
    "Saldo del primer mes / ingresos del primer mes ×100. Sin ingresos no se puede calcular el porcentaje. Depende de los conceptos incluidos en el gasto mensual.",
  "Recuperación según presupuesto":
    "Momento aproximado en que el flujo del escenario cubre el aporte inicial. Sin composición contable de caja, supone que el saldo estimado equivale a efectivo disponible; no es una recuperación definitiva ni garantizada.",
  "Ventas para cubrir el gasto mensual":
    "Gasto mensual total / tarifa por sesión, redondeado hacia arriba. Estima las sesiones que cubren el presupuesto mensual; no requiere calcular capacidad física.",
  "Notas 4–5 del concepto":
    "Suma los conteos de notas 4 y 5 y divide por la base propia de la pregunta, multiplicando por 100. La interpretación favorable requiere validar los anclajes originales de la escala.",
  "Identidad preferida":
    "Alternativa o alternativas con mayor conteo de respuestas para identidad visual. Una preferencia entre diseños no mide aceptación absoluta.",
  "Comprensión y asociación":
    "No hay una pregunta directa sobre comprensión o asociación identificada en los CSV actuales. No se infiere este indicador de las preferencias visuales.",
  "Sedes del informe":
    "Cuenta las seis sedes del estudio incluidas en el informe estratégico. Trujillo continúa disponible en los otros módulos.",
  "Escenarios con cobertura contable":
    "Cuenta las alternativas seleccionadas cuyo escenario de Predicción tiene gastos completos y cobertura de impuestos y depreciación declarada. No confirma rentabilidad ni contrato.",
  "Sedes recomendadas":
    "Solo se seleccionan dos sedes cuando las seis cuentan con escenarios comparables y revisados, se confirman criterios y escala y al menos dos cumplen los filtros de viabilidad. Los empates en el corte quedan pendientes.",
  "Inversión inicial requerida":
    "Total o parcial conocido del mismo escenario de Predicción. El estado indica si falta completar componentes; los parciales no se consideran inversión definitiva.",
  "Gasto mensual":
    "Importe del primer mes del escenario de Predicción. Si es parcial, incluye únicamente componentes conocidos y no habilita una evaluación económica completa.",
  "Resultado con gastos declarados":
    "Ingresos menos los gastos declarados; mientras falte confirmar impuestos, depreciación o composición mensual no se presenta como utilidad neta completa.",
  "Utilidad neta estimada":
    "Ingresos menos el gasto mensual total del escenario con cobertura contable declarada, incluyendo impuestos y depreciación cuando corresponden. Es una estimación condicionada.",
  "ROI estimado":
    "Utilidad acumulada del horizonte / inversión inicial total ×100. Usa directamente el resultado del motor de Predicción y no representa un retorno garantizado.",
  "Margen neto estimado":
    "Utilidad neta estimada / ingresos del primer mes ×100. Si no hay ingresos o cobertura contable, se muestra pendiente.",
  "Capacidad operativa":
    "El modelo simplificado no calcula capacidad física ni ocupación. Requiere validar layout, sillones, horarios y restricciones de la alternativa.",
  "Punto de equilibrio":
    "Menor número entero de sesiones mensuales que cubre el gasto del primer mes según la regla de costos del escenario de Predicción. No valida la capacidad física.",
  "Utilidad neta mensual":
    "Ingresos del primer mes menos gastos comerciales, operación, variables, depreciación, intereses e impuestos. Permite evaluar el resultado contable mensual bajo tus supuestos.",
  "Utilidad neta acumulada":
    "Suma de utilidades netas de cada mes del horizonte; no descuenta la inversión inicial. Puede diferir del efectivo generado.",
  ROI: "Utilidad neta acumulada / inversión total × 100. Corresponde al horizonte seleccionado, no necesariamente a un año. Con deuda, la utilidad incluye intereses y el denominador sigue siendo la inversión total.",
  "Conversión mínima requerida":
    "Sesiones diarias necesarias / personas que pasan frente al módulo × 100. Las sesiones necesarias buscan cubrir los gastos o la meta de utilidad neta, con la regla comercial e impuestos configurados. No equivale a intención de encuesta.",
  "Sesiones necesarias al día":
    "Sesiones mensuales necesarias / días de atención. Se busca alcanzar la utilidad neta mensual objetivo con los costos configurados.",
  "Sesiones necesarias al mes":
    "Menor número entero de servicios que alcanza la ganancia neta objetivo del primer mes. Incluye renta variable, cargos, operación, depreciación, intereses e impuestos. Puede superar la capacidad disponible.",
  "Ocupación necesaria":
    "Sesiones necesarias / capacidad operativa mensual × 100. Más de 100 % indica que la meta requiere más capacidad de la configurada.",
};
export function indicatorHelp(label: string): string {
  return (
    predictiveHelp[label] ??
    help[label] ??
    "Muestra el valor publicado de este indicador; consulta su unidad y fuente para interpretarlo."
  );
}
export function analysisIndicatorHelp(id: string): string {
  return (
    analysisHelp[id] ??
    "Muestra las respuestas publicadas para esta variable; consulta sus categorías, base y unidad."
  );
}
