"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Info, X } from "lucide-react";
export type IndicatorExplanation = {
  meaning: string;
  formula: string;
  limitations?: string;
  use?: string;
  current?: string;
};
export function IndicatorInfo({
  name,
  meaning,
  formula,
  source,
  base = "No corresponde",
  limitations = "Describe los datos publicados; no permite establecer causalidad ni asegurar ventas.",
  current,
  use = "Comparar resultados y detectar información pendiente antes de decidir.",
}: {
  name: string;
  meaning: string;
  formula: string;
  source: string;
  base?: string;
  limitations?: string;
  current: string;
  use?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null),
    id = useId();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (open) ref.current?.showModal();
  }, [open]);
  return (
    <>
      <button
        className="icon-button"
        aria-label={`Información: ${name}`}
        onClick={() => setOpen(true)}
      >
        <Info size={16} />
      </button>
      <dialog
        className="indicator-dialog"
        ref={ref}
        aria-labelledby={id}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === ref.current) ref.current?.close();
        }}
      >
        <button
          className="icon-button"
          aria-label="Cerrar información"
          onClick={() => ref.current?.close()}
        >
          <X size={18} />
        </button>
        {open && (
          <>
            <h2 id={id}>{name}</h2>
            <dl>
              {[
                ["¿Qué significa?", meaning],
                ["¿Cómo se calcula?", formula],
                ["¿Para qué sirve?", use],
                ["Fuente de información", source],
                ["Base de respuestas", base],
                ["Limitaciones", limitations],
                ["Interpretación del resultado actual", current],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </dialog>
    </>
  );
}
