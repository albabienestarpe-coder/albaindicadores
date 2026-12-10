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
    "Muestra las valoraciones de la propuesta frente a otras opciones, según la escala del estudio.",
  identidad:
    "Compara las alternativas de identidad visual para reconocer las más elegidas.",
  logo: "Compara las alternativas de logotipo según las respuestas del estudio.",
  sillon:
    "Compara los modelos de sillón preferidos; ayuda a evaluar el equipamiento.",
  isla: "Compara las propuestas de isla para orientar su diseño.",
  cantidad:
    "Compara las opciones de cantidad de sillones; expresa preferencias, no capacidad óptima.",
  distribucion:
    "Compara las distribuciones del espacio para orientar la experiencia de uso.",
  elementos: "Muestra las preferencias sobre elementos visuales del espacio.",
  ubicacion:
    "Compara dónde prefieren encontrar el servicio dentro del centro comercial.",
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
export function indicatorHelp(label: string): string {
  return (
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
