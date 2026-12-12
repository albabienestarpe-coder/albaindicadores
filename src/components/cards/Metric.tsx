import {
  IndicatorInfo,
  type IndicatorExplanation,
} from "../common/IndicatorInfo";
import type { LucideIcon } from "lucide-react";
import { indicatorHelp } from "../../config/indicatorHelp";
export function Metric({
  label,
  value,
  detail,
  icon: Icon,
  color = "violet",
  source = "indicadores_regionales.csv; intencion_consumo.csv; preferencias_precios.csv; preferencias_duracion.csv",
  explanation,
  visualOnly = false,
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  color?: string;
  source?: string;
  explanation?: IndicatorExplanation;
  visualOnly?: boolean;
}) {
  return (
    <article className={`metric metric-${color}`}>
      <div className="metric-top">
        <span>{label}</span>
        {!visualOnly && (
          <IndicatorInfo
            name={label}
            meaning={explanation?.meaning ?? indicatorHelp(label)}
            formula={explanation?.formula ?? indicatorHelp(label)}
            source={source}
            base={detail}
            current={explanation?.current ?? `${value}. ${detail}`}
            limitations={explanation?.limitations}
            use={explanation?.use}
          />
        )}
        <span className="metric-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
      {explanation && (
        <p className="metric-explanation">{explanation.meaning}</p>
      )}
    </article>
  );
}
