"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Activity,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FlaskConical,
  MapPin,
  Menu,
  PanelLeftClose,
  Sparkles,
  X,
  FileDown,
  Check,
  ExternalLink,
  Info,
} from "lucide-react";
import { useCatalog } from "@/hooks/useCatalog";
import { cities, serializeRows } from "@/services/csv";
import { analysisPages, predictionPages } from "@/config/navigation";
import { Analysis } from "@/features/analysis/Analysis";
import { Prediction } from "@/features/prediction/Prediction";
import { download } from "@/utils/format";
import { useWorkspace } from "./WorkspaceProvider";
import { LocationFilters } from "@/features/analysis/LocationFilters";
import { analysisSites } from "@/features/analysis/data";

export function Dashboard({
  module,
  section = "resumen",
}: {
  module: "analisis" | "prediccion";
  section?: string;
}) {
  const [mobile, setMobile] = useState(false);
  const { collapsed, setCollapsed } = useWorkspace();
  const [analysisOpen, setAnalysisOpen] = useState(module === "analisis"),
    [predictionOpen, setPredictionOpen] = useState(module === "prediccion"),
    [help, setHelp] = useState(false),
    [exported, setExported] = useState(false);
  const { catalog, error, retry } = useCatalog(
    module === "analisis" ? "analysis" : "all",
  );
  const { city: selection, setCity: setSelection } = useWorkspace();
  const available = catalog
    ? module === "analisis"
      ? analysisSites(catalog)
      : cities(catalog)
    : [];
  const city = available.includes(selection) ? selection : (available[0] ?? "");
  const demo = catalog
    ? Object.values(catalog).some((d) => d.mode === "demo")
    : module !== "analisis";
  const pages = module === "analisis" ? analysisPages : predictionPages;
  const title =
    pages.find(([slug]) => slug === section)?.[1] ?? "Resumen general";
  const descriptions: Record<string, string> = {
    resumen:
      module === "analisis"
        ? "Una mirada clara a lo que tus consumidores piensan, prefieren y necesitan."
        : "Convierte tus supuestos en escenarios y toma decisiones con más contexto.",
    comportamiento:
      "Entiende qué mueve a tus consumidores y dónde aparece una oportunidad.",
    precios:
      "Explora cuánto prefieren pagar y cuánto tiempo quieren dedicar a su bienestar.",
    intencion:
      "Del interés a la intención: conoce la respuesta a tu propuesta.",
    diseno: "Un espacio pensado desde las preferencias del consumidor.",
    voz: "Escucha las necesidades, expectativas y razones para volver.",
    segmentacion:
      "Identifica grupos solo cuando los datos permitan describirlos.",
    comparacion:
      "Una misma mirada para entender las diferencias entre ciudades.",
    demanda:
      "Dimensiona la oportunidad sin perder de vista tu capacidad de atención.",
    comercial: "Encuentra el equilibrio entre servicio, capacidad y demanda.",
    financiero: "Haz visibles los costos y el flujo de tu negocio.",
    ganancias:
      "Explora cómo cambian las ganancias a lo largo del horizonte elegido.",
    riesgo: "Comprende la incertidumbre detrás de los resultados.",
    optimizacion:
      "Explora combinaciones comerciales bajo supuestos explícitos.",
    ranking:
      "Compara las oportunidades regionales con criterios transparentes.",
  };
  const navGroup = (which: "analisis" | "prediccion") => {
    const isAnalysis = which === "analisis",
      open = isAnalysis ? analysisOpen : predictionOpen,
      items = isAnalysis ? analysisPages : predictionPages;
    const Icon = isAnalysis ? ChartNoAxesCombined : Sparkles;
    return (
      <div className="nav-group">
        <div className={`nav-module ${module === which ? "current" : ""}`}>
          <Link
            href={`/${which}/`}
            title={isAnalysis ? "Análisis de datos" : "Predicción de datos"}
            onClick={() => setMobile(false)}
          >
            <Icon size={19} />
            <span>
              {isAnalysis ? "Análisis de datos" : "Predicción de datos"}
            </span>
          </Link>
          {!collapsed && (
            <button
              aria-label={`${open ? "Contraer" : "Expandir"} ${which}`}
              aria-expanded={open}
              onClick={() =>
                isAnalysis ? setAnalysisOpen(!open) : setPredictionOpen(!open)
              }
            >
              <ChevronDown size={15} className={open ? "" : "rotated"} />
            </button>
          )}
        </div>
        {open && !collapsed && (
          <div className="nav-children">
            {items.map(([slug, label]) => {
              const href =
                slug === "resumen" ? `/${which}/` : `/${which}/${slug}/`;
              const active = which === module && slug === section;
              return (
                <Link
                  key={slug}
                  href={href}
                  className={active ? "active" : ""}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobile(false)}
                >
                  <span className="nav-mark" />
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  };
  return (
    <div
      className={`app-shell ${collapsed ? "sidebar-collapsed" : ""} ${mobile ? "mobile-open" : ""}`}
    >
      <a className="skip-link" href="#main">
        Ir al contenido
      </a>
      {mobile && (
        <button
          className="sidebar-backdrop"
          aria-label="Cerrar navegación"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className="sidebar">
        <Link
          href="/analisis/"
          className="brand"
          aria-label="Alba Bienestar, inicio"
        >
          <span className="brand-symbol">
            <Activity size={24} />
          </span>
          <span className="brand-name">
            alba<span>BIENESTAR</span>
          </span>
        </Link>
        <button
          className="mobile-close icon-button"
          aria-label="Cerrar menú"
          onClick={() => setMobile(false)}
        >
          <X size={20} />
        </button>
        <div className="workspace-label">
          <span>INTELIGENCIA COMERCIAL</span>
        </div>
        <nav aria-label="Módulos principales">
          {navGroup("analisis")}
          {navGroup("prediccion")}
        </nav>
        <div className="sidebar-bottom">
          {!collapsed && (
            <div className="sidebar-note">
              <span className="small-spark">
                <Sparkles size={16} />
              </span>
              <strong>
                El bienestar también
                <br />
                se entiende con datos.
              </strong>
              <p>Más claridad para tu próxima decisión.</p>
            </div>
          )}
          <button
            className="sidebar-help"
            title="Guía de la plataforma"
            onClick={() => setHelp(!help)}
          >
            <CircleHelp size={18} />
            <span>Guía de la plataforma</span>
          </button>
          <button
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expandir menú" : "Contraer menú"}
          >
            <PanelLeftClose size={17} />
            <span>Contraer menú</span>
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
          <div className="sidebar-footer">
            <span className="avatar">AB</span>
            <div>
              <strong>Alba Bienestar</strong>
              <span>Tu espacio de inteligencia</span>
            </div>
          </div>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Abrir menú"
              onClick={() => {
                setCollapsed(false);
                setMobile(true);
              }}
            >
              <Menu size={21} />
            </button>
            <span>Espacio de trabajo</span>
            <ChevronRight size={13} />
            <span>
              {module === "analisis"
                ? "Análisis de datos"
                : "Predicción de datos"}
            </span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
          <div className="topbar-right">
            <span className="privacy-label">Espacio de análisis</span>
            <span className="avatar avatar-light">AB</span>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <div className={`demo-banner ${!demo ? "real-banner" : ""}`}>
            <span>
              <FlaskConical size={15} />
              <strong>{demo ? "Modo demostración" : "Datos publicados"}</strong>
              <span>
                {demo
                  ? "Explora la plataforma con datos ficticios. No representan resultados reales."
                  : "Consulta la fuente de cada visualización."}
              </span>
            </span>
            <span className="demo-pill">
              {demo ? "DATOS DE EJEMPLO" : "CSV"}
            </span>
          </div>
          <div className="page-heading">
            <div>
              <div className="heading-eyebrow">
                <span className="tiny-line" />
                {module === "analisis"
                  ? "ANÁLISIS DE DATOS"
                  : "PREDICCIÓN DE DATOS"}
              </div>
              <h1>
                {title}
                <span className="heading-dot">.</span>
              </h1>
              <p>{descriptions[section]}</p>
            </div>
            <div className="heading-controls">
              {module === "analisis" &&
              section === "comparacion" ? null : module === "analisis" ? (
                <LocationFilters
                  sites={available}
                  site={city}
                  onChange={setSelection}
                />
              ) : (
                <label className="city-select">
                  <MapPin size={16} />
                  <select
                    aria-label="Seleccionar ciudad"
                    value={city}
                    onChange={(e) => setSelection(e.target.value)}
                    disabled={!available.length}
                  >
                    {!available.length && <option>Cargando ciudades…</option>}
                    {available.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} />
                </label>
              )}
              <button
                className="button button-secondary export-button"
                disabled={!catalog}
                onClick={() => {
                  if (catalog) {
                    const rows = Object.values(catalog)
                      .filter((d) =>
                        module === "analisis"
                          ? ![
                              "parametros_regionales",
                              "modelos_predictivos",
                              "sensibilidad_precios",
                            ].includes(d.id)
                          : d.id === "parametros_regionales",
                      )
                      .flatMap((d) =>
                        d.rows
                          .filter((r) => r.ciudad === city)
                          .map((r) => ({ dataset: d.id, ...r })),
                      );
                    download(serializeRows(rows), "alba-datos.csv");
                    setExported(true);
                    setTimeout(() => setExported(false), 2500);
                  }
                }}
              >
                {exported ? <Check size={15} /> : <FileDown size={15} />}
                <span>{exported ? "Exportado" : "Exportar datos"}</span>
              </button>
            </div>
          </div>
          <div className="content-meta">
            <span>
              <span className="dataset-dot" />
              {catalog ? "Datos disponibles" : "Conectando con el estudio"}
            </span>
            <span>
              Fuente: {demo ? "estudio de demostración" : "archivos publicados"}
              <span className="meta-separator">·</span>
              {city || "—"}, Perú
            </span>
          </div>
          {help && (
            <section className="help-panel">
              <button
                className="icon-button"
                aria-label="Cerrar guía"
                onClick={() => setHelp(false)}
              >
                <X size={18} />
              </button>
              <h2>Tu próxima decisión empieza aquí</h2>
              <p>
                <strong>Análisis de datos</strong> muestra lo que responde el
                estudio. Cambia la ciudad, amplía un gráfico o consulta sus
                datos.
              </p>
              <p>
                <strong>Predicción de datos</strong> calcula escenarios a partir
                de parámetros editables. Abre «Parámetros» para ajustar demanda,
                inversión y costos.
              </p>
              <p>
                Los datos de demostración son ficticios. Los escenarios y las
                probabilidades simuladas no garantizan ventas ni ganancias.
              </p>
              <a href="/data/manifest.csv" download>
                <ExternalLink size={14} />
                Consultar catálogo CSV
              </a>
            </section>
          )}
          {error ? (
            <section className="empty-state" role="alert">
              <Info size={24} />
              <h2>No pudimos cargar el estudio</h2>
              <p>{error}</p>
              <button className="button button-primary" onClick={retry}>
                Volver a intentar
              </button>
            </section>
          ) : !catalog ? (
            <div aria-busy="true" aria-label="Cargando estudio">
              <div className="metrics">
                {[0, 1, 2, 3].map((i) => (
                  <div className="skeleton metric" key={i} />
                ))}
              </div>
              <div className="chart-grid">
                <div className="skeleton skeleton-chart" />
                <div className="skeleton skeleton-chart" />
              </div>
            </div>
          ) : !city ? (
            <section className="empty-state">
              <h2>No hay ciudades disponibles</h2>
              <p>Revisa los archivos del catálogo.</p>
            </section>
          ) : module === "analisis" ? (
            <Analysis catalog={catalog} city={city} section={section} />
          ) : (
            <Prediction
              key={city}
              catalog={catalog}
              city={city}
              section={section}
            />
          )}
          <footer className="page-footer">
            <span>
              alba bienestar <span>·</span> Inteligencia para crecer con
              propósito
            </span>
            <span>
              {demo
                ? "Demostración · sin datos comerciales reales"
                : "Consulta las fuentes antes de decidir"}
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
