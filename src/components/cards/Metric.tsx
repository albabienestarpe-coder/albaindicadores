import type { LucideIcon } from "lucide-react";
import { indicatorHelp } from "../../config/indicatorHelp";
export function Metric({
  label,
  value,
  detail,
  icon: Icon,
  color = "violet",
}: {
  label: string;
  value: string;
  detail: string;
  icon: LucideIcon;
  color?: string;
}) {
  return (
    <article className={`metric metric-${color}`}>
      <div className="metric-top">
        <span>{label}</span>
        <span className="metric-icon">
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
      <p className="indicator-explanation">{indicatorHelp(label)}</p>
    </article>
  );
}
