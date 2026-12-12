import type { Catalog } from "@/types/data";
import type { ExpenseProjection } from "@/features/prediction/expenseModel";
import { profitMargin } from "@/utils/financial/engine";
export function economicCompliance(
  c: Catalog,
  model: ExpenseProjection | null,
) {
  const keys = [
    "margen_minimo_pct",
    "roi_objetivo_pct",
    "recuperacion_max_meses",
  ];
  const rows = keys.map((key) =>
    c.entradas_simulador?.rows.find((r) => r.campo === key),
  );
  const configured = rows.some(
    (r) => r?.valor !== null && r?.valor !== undefined,
  );
  const values = rows.map((r) =>
    typeof r?.valor === "number" && Number.isFinite(r.valor) ? r.valor : null,
  );
  const confirmed = rows.every((r) => r?.estado === "confirmado");
  const [margin, roi, recovery] = values;
  const valid =
    margin !== null &&
    margin >= 0 &&
    margin <= 100 &&
    roi !== null &&
    roi >= 0 &&
    recovery !== null &&
    recovery > 0;
  const first = model?.result.months[0],
    actualMargin = first ? profitMargin(first.net, first.revenue) : null;
  const checks = [
    {
      name: "Margen",
      target: margin,
      value: actualMargin,
      pass: valid && actualMargin !== null ? actualMargin >= margin! : null,
    },
    {
      name: "ROI del horizonte",
      target: roi,
      value: model?.result.roi ?? null,
      pass:
        valid && model?.result.roi != null ? model.result.roi >= roi! : null,
    },
    {
      name: "Recuperación máxima",
      target: recovery,
      value: model?.result.payback ?? null,
      pass:
        !valid || !model
          ? null
          : model.result.payback !== null
            ? model.result.payback <= recovery!
            : recovery! <= model.p.months
              ? false
              : null,
    },
  ];
  return {
    configured,
    confirmed,
    checks,
    score:
      valid && model && checks.every((v) => v.pass !== null)
        ? (checks.filter((v) => v.pass).length / 3) * 100
        : null,
  };
}
