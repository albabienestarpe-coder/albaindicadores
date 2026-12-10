"use client";
import { MapPin, ChevronDown } from "lucide-react";
import { locationGroups } from "./data";
export function LocationFilters({
  sites,
  site,
  onChange,
}: {
  sites: string[];
  site: string;
  onChange: (site: string) => void;
}) {
  const groups = locationGroups(sites),
    current = groups.find((g) => g.sites.includes(site));
  return (
    <div className="analysis-location-filters">
      <label
        className="city-select"
        title="Agrupación por prefijos compartidos de la columna ciudad; los resultados siempre se calculan por sede independiente."
      >
        <MapPin size={16} />
        <select
          aria-label="Seleccionar ciudad"
          value={current?.city ?? ""}
          disabled={!groups.length}
          onChange={(e) =>
            onChange(
              groups.find((g) => g.city === e.target.value)?.sites[0] ?? "",
            )
          }
        >
          {!groups.length && <option>Cargando ciudades…</option>}
          {groups.map((g) => (
            <option key={g.city}>{g.city}</option>
          ))}
        </select>
        <ChevronDown size={14} />
      </label>
      {current && (
        <label className="city-select">
          <span className="filter-caption">Sede</span>
          <select
            aria-label="Seleccionar sede"
            value={site}
            onChange={(e) => onChange(e.target.value)}
          >
            {current.sites.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <ChevronDown size={14} />
        </label>
      )}
    </div>
  );
}
