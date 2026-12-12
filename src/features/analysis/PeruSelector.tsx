"use client";
import { useState, useId } from "react";
import { MapPin, Check, Layers3 } from "lucide-react";
import geography from "../../../public/maps/peru.json";
import departments from "../../../public/maps/departments-source.json";
import { locationGroups } from "./data";
const project = (longitude: number, latitude: number) => [
  (longitude + 82) * 24 + 70,
  (1 - latitude) * 24 + 15,
];
const regions = departments.features.map((feature) => {
  const polygons =
    feature.geometry.type === "Polygon"
      ? [feature.geometry.coordinates as number[][][]]
      : (feature.geometry.coordinates as number[][][][]);
  return {
    name: feature.properties.NOMBDEP,
    path: polygons
      .flatMap((polygon) =>
        polygon.map(
          (ring) =>
            ring
              .map(
                ([lon, lat], i) =>
                  `${i ? "L" : "M"}${project(lon, lat).join(",")}`,
              )
              .join(" ") + " Z",
        ),
      )
      .join(" "),
  };
});
export function PeruSelector({
  sites,
  selected,
  onChange,
  multiple = true,
}: {
  sites: string[];
  selected: string[];
  onChange: (sites: string[]) => void;
  multiple?: boolean;
}) {
  const radioName = useId();
  const groups = locationGroups(sites),
    [focused, setFocused] = useState<string | null>(null);
  const toggle = (site: string) =>
    onChange(
      !multiple
        ? [site]
        : selected.includes(site)
          ? selected.filter((s) => s !== site)
          : [...selected, site],
    );
  const choose = (city: string) => {
    const group = groups.find((g) => g.city === city);
    if (!group) return;
    setFocused(city);
    if (group.sites.length === 1) toggle(group.sites[0]);
  };
  const visible = focused
    ? groups.filter((g) => g.city === focused).flatMap((g) => g.sites)
    : sites;
  return (
    <section
      className="peru-selector"
      aria-label="Seleccionar sedes en el mapa del Perú"
    >
      <div className="peru-map-panel">
        <div className="peru-map-heading">
          <span className="eyebrow">EXPLORA EL ESTUDIO</span>
          <h2>
            Una mirada al Perú<span>.</span>
          </h2>
          <p>
            {multiple
              ? "Pulsa una ciudad para elegir las sedes que quieres comparar."
              : "Pulsa una ciudad y elige la sede que quieres consultar."}
          </p>
        </div>
        <svg
          viewBox="0 0 540 520"
          className="peru-map"
          aria-label="Mapa del Perú con las ciudades del estudio"
        >
          <defs>
            <linearGradient id="peru-fill" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--pink-light)" />
              <stop offset="100%" stopColor="var(--violet-tint)" />
            </linearGradient>
          </defs>
          {regions.map((region) => {
            const matching = groups.filter(
              (group) =>
                geography.cities.find((c) => c.name === group.city)
                  ?.department === region.name,
            );
            const active =
              matching.length > 0 &&
              (multiple
                ? matching.every((group) =>
                    group.sites.every((site) => selected.includes(site)),
                  )
                : matching.some((group) =>
                    group.sites.some((site) => selected.includes(site)),
                  ));
            return (
              <path
                key={region.name}
                d={region.path}
                fillRule="evenodd"
                data-department={region.name}
                data-selected={active}
                className={`peru-department ${active ? "is-selected" : ""}`}
                onClick={() => {
                  if (matching[0]) choose(matching[0].city);
                }}
              >
                <title>
                  {region.name}
                  {active ? " · seleccionado" : ""}
                </title>
              </path>
            );
          })}
          <text
            x="75"
            y="330"
            className="peru-ocean"
            transform="rotate(-57 75 330)"
          >
            OCÉANO PACÍFICO
          </text>
          {groups.map((group) => {
            const geo = geography.cities.find((c) => c.name === group.city);
            if (!geo) return null;
            const [x, y] = project(geo.longitude, geo.latitude);
            const count = group.sites.filter((s) =>
              selected.includes(s),
            ).length;
            const left =
              geo.longitude < -79 ||
              (geo.longitude < -76 && geo.latitude < -10);
            return (
              <g
                key={group.city}
                className={`peru-point ${count ? "is-selected" : ""} ${focused === group.city ? "is-focused" : ""}`}
                role="button"
                tabIndex={0}
                aria-label={`${group.city}: ${count} de ${group.sites.length} sedes seleccionadas`}
                aria-pressed={
                  multiple ? count === group.sites.length : count > 0
                }
                onClick={() => choose(group.city)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    choose(group.city);
                  }
                }}
              >
                <title>
                  {group.city} · {group.sites.length}{" "}
                  {group.sites.length === 1 ? "sede" : "sedes"}
                </title>
                <circle cx={x} cy={y} r="22" className="peru-touch" />
                <circle cx={x} cy={y} r="14" className="peru-halo" />
                <circle cx={x} cy={y} r="6" className="peru-dot" />
                <text
                  x={x + (left ? -20 : 20)}
                  y={y + 4}
                  textAnchor={left ? "end" : "start"}
                >
                  {group.city}
                  {group.sites.length > 1 ? ` · ${group.sites.length}` : ""}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="peru-legend">
          <span>
            <i />
            {multiple ? "Todas sus sedes seleccionadas" : "Sede seleccionada"}
          </span>
          <span>
            <i />
            {multiple ? "Sin selección completa" : "Sin seleccionar"}
          </span>
        </div>
        <p className="peru-map-note">
          El color indica selección, no resultados de todo el departamento.{" "}
          {multiple
            ? "Lima se pinta al seleccionar sus dos sedes."
            : "En Lima puedes elegir Comas o Bellavista."}
        </p>
      </div>
      <div className="peru-selection-panel">
        <span className="map-panel-icon">
          <Layers3 size={20} />
        </span>
        <h3>
          {focused ?? (multiple ? "Arma tu comparación" : "Elige tu sede")}
        </h3>
        <p>
          {!multiple
            ? "Elige una sede. Sus indicadores se actualizarán automáticamente."
            : focused && visible.length > 1
              ? "Elige cada sede por separado. Sus respuestas y resultados se mantienen independientes."
              : "Selecciona las sedes para descubrir sus diferencias. Puedes combinar distintas ciudades."}
        </p>
        <div className="peru-selection-count">
          <strong>{selected.length}</strong>
          <span>de {sites.length} sedes seleccionadas</span>
        </div>
        <div className="peru-site-list">
          {visible.map((site) => (
            <label
              key={site}
              className={selected.includes(site) ? "active" : ""}
            >
              <input
                type={multiple ? "checkbox" : "radio"}
                name={multiple ? undefined : radioName}
                checked={selected.includes(site)}
                onChange={() => toggle(site)}
              />
              <MapPin size={17} />
              <span>{site}</span>
              {selected.includes(site) && <Check size={16} />}
            </label>
          ))}
        </div>
        {multiple && (
          <div className="peru-selection-actions">
            <button onClick={() => onChange([...sites])}>
              Seleccionar todas
            </button>
            <button onClick={() => onChange([])}>Limpiar selección</button>
          </div>
        )}
        {focused && (
          <button
            className="button button-secondary"
            onClick={() => setFocused(null)}
          >
            Ver todas las sedes
          </button>
        )}
        <p className="peru-selection-hint">
          El mapa selecciona las sedes. Los indicadores de abajo se actualizan
          con tu selección.
        </p>
      </div>
    </section>
  );
}
