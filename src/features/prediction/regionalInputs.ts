import type { Catalog } from "@/types/data";
import { defaults, type Inputs } from "@/utils/financial/engine";
import { numberCell } from "@/services/csv";
export function regionalInputs(catalog: Catalog, city: string): Inputs {
  const row = catalog.parametros_regionales?.rows.find(
    (r) => r.ciudad === city,
  );
  const sensitivity = catalog.sensibilidad_precios?.rows.find(
    (r) => r.ciudad === city,
  );
  const optional = row
    ? Object.fromEntries(
        Object.keys(defaults)
          .filter((key) => row[key] !== null && row[key] !== undefined)
          .map((key) => [key, numberCell(row[key])]),
      )
    : {};
  return {
    ...defaults,
    ...optional,
    ...(row
      ? {
          visitors: numberCell(row.visitantes_diarios),
          passers: numberCell(row.transeuntes_diarios),
          conversion: numberCell(row.conversion),
        }
      : {}),
    ...(sensitivity?.elasticidad !== null &&
    sensitivity?.elasticidad !== undefined
      ? {
          elasticity: numberCell(sensitivity.elasticidad),
          price: numberCell(sensitivity.precio_referencia),
        }
      : {}),
  };
}
