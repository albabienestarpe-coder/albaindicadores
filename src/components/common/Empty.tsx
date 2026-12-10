import { Info, Layers3 } from "lucide-react";
export function Empty({
  title,
  text,
  icon = "info",
}: {
  title: string;
  text: string;
  icon?: string;
}) {
  const Icon = icon === "layers" ? Layers3 : Info;
  return (
    <section className="empty-state">
      <span className="empty-icon">
        <Icon size={25} />
      </span>
      <h2>{title}</h2>
      <p>{text}</p>
    </section>
  );
}
