"use client";
import { useState } from "react";
import { Users, Wallet, Clock3 } from "lucide-react";
import type { Catalog } from "@/types/data";
import { PeruSelector } from "@/features/analysis/PeruSelector";
import { Metric } from "@/components/cards/Metric";
import { periods, resultSites, packageRecords, type Period } from "./results";
import { display } from "./ResultsView";

export function PackageResults({
  catalog,
  city,
}: {
  catalog: Catalog;
  city: string;
}) {
  const sites = resultSites(catalog);
  const [site, setSite] = useState(
    () => sites.find((s) => s.name === city)?.id ?? sites[0]?.id ?? "",
  );
  const [period, setPeriod] = useState<Period>("mes");
  const [selectedPackage, setSelectedPackage] = useState("");
  const records = packageRecords(catalog, site, period);
  const packages = records.map((r) => String(r.paquete));
  const packageName = packages.includes(selectedPackage)
    ? selectedPackage
    : (packages[0] ?? "");
  const record = records.find((r) => r.paquete === packageName);
  return (
    <div className="prediction-view published-results">
      <PeruSelector
        multiple={false}
        sites={sites.map((s) => s.name)}
        selected={sites.filter((s) => s.id === site).map((s) => s.name)}
        onChange={(names) => {
          const next = sites.find((s) => s.name === names[0]);
          if (next) setSite(next.id);
        }}
      />
      <section className="simulator-start">
        <div className="result-selectors">
          <label className="select-field">
            Periodo
            <select
              aria-label="Periodo del paquete"
              value={period}
              onChange={(e) => setPeriod(e.target.value as Period)}
            >
              {periods.map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="select-field">
            Paquete
            <select
              aria-label="Paquete de servicio"
              value={packageName}
              onChange={(e) => setSelectedPackage(e.target.value)}
            >
              {packages.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      {record ? (
        <div className="metrics">
          <Metric
            label="Sesiones estimadas"
            value={display(record.sesiones)}
            detail="Sesiones del paquete en el periodo seleccionado."
            icon={Users}
            source="resultados_paquetes.csv"
            visualOnly
          />
          <Metric
            label="Ingresos del paquete"
            value={display(record.ingresos_pen, true)}
            detail="Ingresos publicados para la sede, periodo y paquete."
            icon={Wallet}
            source="resultados_paquetes.csv"
            visualOnly
          />
          <Metric
            label="Precio del paquete"
            value={display(record.precio_pen, true)}
            detail="Precio por sesión publicado en el archivo."
            icon={Wallet}
            source="resultados_paquetes.csv"
            visualOnly
          />
          <Metric
            label="Duración del servicio"
            value={`${display(record.duracion_min)} minutos`}
            detail="Duración publicada para el paquete seleccionado."
            icon={Clock3}
            source="resultados_paquetes.csv"
            visualOnly
          />
        </div>
      ) : (
        <p className="notice" role="status">
          No hay resultados publicados para esta sede, periodo y paquete.
        </p>
      )}
    </div>
  );
}
