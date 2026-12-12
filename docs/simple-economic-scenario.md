# Escenario económico con cinco datos

La evaluación económica usa directamente inversión inicial total, gasto mensual total, tráfico diario, porcentaje estimado que compraría y días de atención. No exige un desglose de inversión, alquiler, garantía, impuestos u operación para presentar el escenario básico. La tarifa procede del paquete seleccionado en el CSV; crecimiento 0 % y mes actual de Lima son valores iniciales explícitos y editables en opciones.

Los totales se guardan en los mismos borradores y parámetros del motor existente. Se conservan los totales completos anteriores; no se convierten los parciales del CSV en totales y no se suman componentes a importes manuales. Las referencias del CSV son de solo lectura y opcionales.

La interfaz elimina las tarjetas repetidas de inversión y gasto mensual y la tarjeta de capacidad operativa. Explica el saldo mensual como ingresos menos gasto total. Los retornos y recuperación del presupuesto son estimaciones condicionadas, sin convertirlos en resultados contables definitivos. La utilidad neta requiere confirmación explícita de cobertura total, incluidos impuestos y depreciación; esa confirmación no obliga a desglosar el importe. La composición de caja sigue siendo desconocida si no hay datos suficientes. Las reglas de recomendación integral mantienen sus validaciones.

## Tipo de cambio

`/api/exchange-rate` consulta la serie diaria oficial BCRP `PD04640PD`, SBS venta, sin credenciales comerciales. Usa una ventana de 45 días, omite `n.d.`, ceros y fechas inválidas/futuras y selecciona la última cotización numérica. Conserva fecha de cotización y de consulta; no llama “hoy” a un dato anterior. El parser admite el JSON válido seguido de avisos HTML del servicio.

La consulta se realiza al abrir, al recuperar el foco y periódicamente; el servidor conserva una caché máxima de una hora y renueva al cambiar el día de Lima. El botón de actualización omite la caché. Sin conexión se distingue el último dato consultado, o se informa la ausencia de cotización; el cálculo en soles continúa funcionando.

Solo se convierte una inversión ingresada expresamente en USD. Actualizar el tipo de cambio no modifica inversiones ingresadas en PEN ni el gasto mensual. Los CSV permanecen intactos. El tipo de cambio monetario no reemplaza el porcentaje de compradores: no se inventa una conversión nacional de ventas para el negocio.

Fuentes: [BCRP, tipo de cambio nominal diario](https://estadisticas.bcrp.gob.pe/estadisticas/series/diarias/tipo-de-cambio-nominal) y [documentación de BCRPData](https://estadisticas.bcrp.gob.pe/estadisticas/series/documentos/bcrpdataguiadeuso.pdf).

Validación: 82 pruebas unitarias aprobadas; navegador verifica cinco entradas, funcionamiento sin cotización, importes sin duplicar, moneda, actualización y separación de alternativas en desktop, tablet y móvil. TypeScript, ESLint y build de producción correctos.
