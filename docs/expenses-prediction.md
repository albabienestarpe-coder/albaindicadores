# Gastos del simulador

La configuración carga dinámicamente `public/data/prediction/gastos_prediccion.csv` y relaciona cada registro mediante `mall_id` y `modulo_id`. Los archivos anteriores se conservan. El navegador solo modifica el escenario de la sesión.

La pantalla principal contiene ubicación y siete parámetros: gasto inicial, gasto mensual, tráfico diario, conversión de pago, días al mes, crecimiento mensual y mes de inicio. Los cinco datos de demanda y calendario los proporciona el usuario. El detalle permanece oculto inicialmente.

## Modalidades

- Automática: los componentes conocidos del CSV se precargan y pueden editarse. Los valores vacíos son desconocidos. Mientras falten datos o confirmaciones, el importe se identifica como parcial y no permite una proyección definitiva.
- Manual: el usuario declara el total en soles. Ese importe sustituye el cálculo por componentes y se identifica como personalizado; no se vuelven a sumar los componentes del CSV.
- Restaurar recupera los componentes originales y elimina las modificaciones de gastos del escenario. Conserva los datos de demanda.

## Inversión inicial

Se suman sillones en USD por tipo de cambio, pie de ingreso, revisión, desembolso efectivo de garantía, capital de trabajo, otros gastos e impuestos adicionales. El parcial documentado se usa para comprobar la composición, nunca como una partida adicional. Los parciales actuales corresponden a pie de ingreso más revisión.

La garantía por depósito usa el depósito; la carta fianza requiere indicar desembolso efectivo y costo. Su importe nominal es informativo y nunca se suma como efectivo.

El capital de trabajo puede declararse directamente o calcularse como meses de reserva por gasto mensual fijo de caja, excluyendo depreciación. Un capital declarado reemplaza la reserva calculada.

## Gasto mensual

La renta requiere confirmar si corresponde al máximo entre mínimo y porcentaje de ventas, o a la suma de ambos. Se debe confirmar la base de gastos comunes y promoción. La renta mínima se suma una sola vez; el parcial mensual actual coincide con ella.

El gasto incorpora gastos comunes, promoción, provisión de rentas adicionales, otros gastos operativos, presupuesto de impuestos y depreciación. Las rentas adicionales se provisionan mensualmente y se concilian en el flujo anual. El incremento anual se aplica a partir del segundo año. Los ajustes contractuales por IPC requieren un valor explícito cuando correspondan al horizonte.

Los porcentajes variables se recalculan según las ventas proyectadas de cada mes. El detalle distingue componentes fijos y variables. El pie de ingreso confirmado como anticipo se descuenta de los pagos de alquiler en el flujo de caja automático para evitar duplicar el desembolso.

Los impuestos requieren confirmar su cobertura y un presupuesto adicional cuando corresponda: una tasa sin base documentada no se aplica indiscriminadamente a todas las partidas. Para mostrar utilidad neta se exige confirmar la composición mensual, impuestos y depreciación. Sin esa confirmación, los resultados manuales se denominan resultados con gastos declarados y no muestran recuperación definitiva.

## Comprobaciones

Las pruebas verifican las ocho ubicaciones reales, nulos, unión por ambas claves, componentes sin duplicación, garantías, rentas variables, rentas adicionales, anticipos, depreciación, reemplazo manual y restauración sin mutar el catálogo. Las pruebas de navegador cubren escritorio, tablet y móvil, gráficos y actualización de indicadores.
