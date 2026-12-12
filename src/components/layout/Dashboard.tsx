"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Activity,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  PanelLeftClose,
  Sparkles,
  X,
  Info,
} from "lucide-react";
import { useCatalog } from "@/hooks/useCatalog";
import { strategyPages, strategyGroups } from "@/config/navigation";
import { StrategicReport } from "@/features/strategy/StrategicReport";
import { reportSites } from "@/features/strategy/data";
import { useWorkspace } from "./WorkspaceProvider";

export function Dashboard({ section = "resumen" }: { section?: string }) {
  const [mobile, setMobile] = useState(false);
  const { collapsed, setCollapsed, city: selectedCity } = useWorkspace();
  const { catalog, error, retry } = useCatalog();
  const city = reportSites.includes(selectedCity)
    ? selectedCity
    : reportSites[0];
  const title =
    strategyPages.find(([id]) => id === section)?.[1] ?? "Objetivo del informe";
  const reportLink = ([slug, label]: readonly [string, string]) => (
    <Link
      key={slug}
      href={slug === "resumen" ? "/informe/" : `/informe/${slug}/`}
      className={section === slug ? "active" : ""}
      aria-current={section === slug ? "page" : undefined}
      title={label}
      onClick={() => setMobile(false)}
    >
      <span className="report-nav-number">
        {strategyPages.findIndex(([id]) => id === slug) + 1}
      </span>
      <span className="report-nav-label">{label}</span>
    </Link>
  );
  return (
    <div
      className={`app-shell report-shell ${collapsed ? "sidebar-collapsed" : ""} ${mobile ? "mobile-open" : ""}`}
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
        <Link href="/" className="brand" aria-label="Alba Bienestar, inicio">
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
          <span>ESTUDIO DE MERCADO</span>
        </div>
        <nav aria-label="Módulos principales">
          <div className="report-navigation">
            {reportLink(strategyPages[0])}
            {strategyGroups.map((group, i) => (
              <details className="report-menu-group" key={group.label} open>
                <summary>
                  <span className="report-menu-icon">
                    {i === 0 ? (
                      <ChartNoAxesCombined size={18} />
                    ) : (
                      <Sparkles size={18} />
                    )}
                  </span>
                  <span className="report-menu-title">{group.label}</span>
                  <ChevronDown size={15} />
                </summary>
                <div role="group" aria-label={group.label}>
                  {group.pages.map(reportLink)}
                </div>
              </details>
            ))}
          </div>
        </nav>
        <div className="sidebar-bottom">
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
            <span>Informe estratégico</span>
            <ChevronRight size={13} />
            <strong>{title}</strong>
          </div>
        </header>
        <main id="main" tabIndex={-1}>
          <div className="page-heading">
            <div>
              <h1>
                {title}
                <span className="heading-dot">.</span>
              </h1>
              <p>
                {section === "conclusiones"
                  ? "Consulta las sesiones, ingresos, precio y duración de cada paquete."
                  : "Seis sedes, evidencia del estudio y resultados económicos para decidir con contexto."}
              </p>
            </div>
          </div>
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
          ) : (
            <StrategicReport catalog={catalog} city={city} section={section} />
          )}
          <footer className="page-footer">
            <span>
              alba bienestar <span>·</span> Inteligencia para crecer con
              propósito
            </span>
            <span>
              Estudio de mercado · Resultados de encuestas y proyecciones
              preliminares
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}
