"use client";
import { useState } from "react";
import { Heart, Sparkles, Wallet, Clock3, Target } from "lucide-react";
import type { Catalog } from "@/types/data";
import { useWorkspace } from "@/components/layout/WorkspaceProvider";
import { Metric } from "@/components/cards/Metric";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars } from "@/components/charts/options";
import { QuestionChart } from "@/features/analysis/QuestionChart";
import { studySummary } from "@/features/analysis/studySummary";
import {
  baseLabel,
  preferred,
  question,
  questions,
  rate,
  normalizeLabel,
  groupTitles,
} from "@/features/analysis/data";
import { PeruSelector } from "@/features/analysis/PeruSelector";
import { Prediction } from "@/features/prediction/Prediction";
import { PackageResults } from "@/features/prediction/PackageResults";
import { BrandingGuide, brandingExplanations } from "./BrandingGuide";
import { BrandingQuestions } from "./BrandingQuestions";
import { SurveyComparison } from "./SurveyComparison";
import { reportSites } from "./data";
import { percent } from "@/utils/format";
const pct = (v: number | null | undefined) =>
  v == null ? "Sin datos" : percent(v);
export function StrategicReport({
  catalog,
  city,
  section,
}: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const workspace = useWorkspace();
  if (section === "comercial" || section === "branding")
    return (
      <>
        <PeruSelector
          sites={reportSites}
          selected={[city]}
          multiple={false}
          onChange={(sites) => {
            if (sites[0]) workspace.setCity(sites[0]);
          }}
        />
        <SurveyEvaluation catalog={catalog} city={city} section={section} />
      </>
    );
  if (section === "comparacion-resultados")
    return <SurveyComparison catalog={catalog} city={city} branding={false} />;
  if (section === "conclusiones")
    return <PackageResults catalog={catalog} city={city} />;
  if (section === "viabilidad" || section === "consolidado")
    return (
      <Prediction
        catalog={catalog}
        city={city}
        individual
        allIndicators={section === "consolidado"}
        section={section === "consolidado" ? "comparativo" : "rentabilidad"}
      />
    );
  return (
    <div className="analysis-view strategic-report">
      <section className="chart-card commercial-card report-objective">
        <span className="eyebrow">
          EVALUACIÓN COMERCIAL, BRANDING Y VIABILIDAD ECONÓMICA
        </span>
        <h2>Informe de estudio de mercado</h2>
        <p>
          Presentar los resultados del estudio de mercado realizado en las seis
          sedes evaluadas, con la finalidad de identificar las oportunidades
          comerciales, medir la aceptación del concepto de marca y evaluar la
          viabilidad económica de cada ubicación.
        </p>
        <p>
          El análisis permitirá comparar los resultados obtenidos y determinar
          las dos sedes con mejores condiciones para continuar con el proyecto,
          sustentando la decisión mediante información comercial, percepción del
          consumidor y criterios de rentabilidad.
        </p>
        <h3>Sedes evaluadas</h3>
        <div className="report-scope">
          {[
            "Cajamarca",
            "Chiclayo",
            "Huancayo",
            "Arequipa",
            "Comas",
            "Bellavista",
          ].map((site) => (
            <span key={site}>{site}</span>
          ))}
        </div>
      </section>
    </div>
  );
}
function SurveyEvaluation({
  catalog: c,
  city,
  section,
}: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const [topic, setTopic] = useState("comportamiento_consumidor|factores");
  const alternatives = reportSites.map((site) => ({
    site,
    study: studySummary(c, site),
  }));
  const current = alternatives.find((a) => a.site === city) ?? alternatives[0];
  const comparison = (
    dimension: "positive" | "highConcept",
    title: string,
    explanation: string,
  ) => {
    const data = alternatives
      .flatMap((a) =>
        a.study[dimension] === null
          ? []
          : [{ name: a.site, value: a.study[dimension]!, count: 0 }],
      )
      .sort((a, b) => b.value - a.value);
    return (
      <ChartCard
        title={title}
        subtitle="Seis sedes · bases independientes por pregunta"
        option={bars(data, true, "%", 70)}
        rows={data.map((d) => ({
          Sede: d.name,
          Porcentaje: d.value,
          Base:
            dimension === "positive"
              ? alternatives
                  .find((a) => a.site === d.name)!
                  .study.intent.bases.join(" / ")
              : alternatives
                  .find((a) => a.site === d.name)!
                  .study.concept.bases.join(" / "),
        }))}
        source="intencion_consumo.csv"
        explanation={explanation}
        insight="Las diferencias describen las respuestas recogidas. No demuestran conversión de pago ni significancia estadística."
        size="tall"
      />
    );
  };

  if (section === "comercial") {
    const all = [
      "comportamiento_consumidor",
      "preferencias_precios",
      "preferencias_duracion",
      "preferencias_paquetes",
      "voz_consumidor",
    ].flatMap((id) => questions(c, current.site, id));
    const q = all.find((q) => `${q.dataset}|${q.group}` === topic) ?? all[0];
    const intent = current.study.intent;
    const uncertainty = rate(
      intent,
      (n) => normalizeLabel(n) === "indecisos" || /no$/.test(normalizeLabel(n)),
    );
    const peers = alternatives.filter((a) => a.study.positive !== null);
    return (
      <div className="analysis-view strategic-report">
        <p className="notice">
          Resultados de encuestas y escenarios económicos se evalúan por
          separado. Las preferencias no se convierten en ventas. Los escenarios
          económicos son estimaciones bajo los supuestos configurados.
        </p>
        <div className="section-intro">
          <span className="eyebrow">EVALUACIÓN INDIVIDUAL</span>
          <h2>{current.site}</h2>
          <p>
            Datos de la sede; las bases de la encuesta regular y de concepto
            pueden ser distintas.
          </p>
        </div>
        <div className="metrics">
          <Metric
            label="Intención de consumo"
            value={pct(current.study.positive)}
            detail={baseLabel(intent)}
            icon={Heart}
          />
          <Metric
            label="Interés en el servicio"
            value={pct(current.study.interestRate)}
            detail={baseLabel(current.study.interest)}
            icon={Sparkles}
          />
          <Metric
            label="Precio preferido"
            value={current.study.price ?? "Sin datos"}
            detail={baseLabel(current.study.prices)}
            icon={Wallet}
          />
          <Metric
            label="Duración preferida"
            value={current.study.durationPreference ?? "Sin datos"}
            detail={baseLabel(current.study.duration)}
            icon={Clock3}
          />
        </div>
        <section className="chart-card commercial-card">
          <h2>Hallazgos y oportunidades</h2>
          <ul className="report-list">
            <li>
              Fortaleza observada:{" "}
              {current.study.leaders
                ? `los factores más mencionados son ${current.study.leaders}.`
                : "faltan factores de compra publicados."}
            </li>
            <li>
              {current.study.positive === null
                ? "Intención no disponible."
                : `${peers.filter((a) => a.study.positive! > current.study.positive!).length} sedes tienen mayor intención declarada que esta sede; no es una prueba de diferencia estadística.`}
            </li>
            <li>
              Debilidad o fricción declarada: {pct(uncertainty)} de respuestas
              indecisas o negativas de intención. No representa rechazo medido
              de marca.
            </li>
            <li>
              Oportunidad a validar: contrastar{" "}
              {current.study.price ?? "el precio"} y{" "}
              {current.study.durationPreference ?? "la duración"} preferidos con
              las tarifas propuestas, sus costos y un piloto de compra real.
            </li>
            <li>
              Voz del consumidor:{" "}
              {preferred(
                question(c, current.site, "voz_consumidor", "expectativas"),
              ) ?? "sin expectativas publicadas"}
              . Son categorías exploratorias; consulta las respuestas originales
              antes de decidir.
            </li>
          </ul>
        </section>
        <div className="comparison-controls">
          <label className="select-field">
            Aspecto comercial
            <select
              value={q ? `${q.dataset}|${q.group}` : ""}
              onChange={(e) => setTopic(e.target.value)}
            >
              {all.map((q) => (
                <option
                  key={`${q.dataset}|${q.group}`}
                  value={`${q.dataset}|${q.group}`}
                >
                  {groupTitles[q.group] ?? q.group}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="chart-grid">
          <QuestionChart catalog={c} site={current.site} q={intent} donut />
          {q && <QuestionChart catalog={c} site={current.site} q={q} />}
        </div>
      </div>
    );
  }
  if (section === "branding") {
    const explanations = brandingExplanations(c, current.site);
    return (
      <div className="analysis-view strategic-report">
        <div className="section-intro">
          <span className="eyebrow">EVALUACIÓN INDIVIDUAL</span>
          <h2>{current.site}</h2>
          <p>
            Datos de la sede; las bases de la encuesta regular y de concepto
            pueden ser distintas.
          </p>
        </div>
        <div className="notice">
          Las notas 4–5 agrupan respuestas numéricas; falta validar los anclajes
          del cuestionario. No se infiere aceptación de la identidad a partir de
          una preferencia entre diseños.
        </div>
        <BrandingQuestions key={current.site} catalog={c} site={current.site} />
        <div className="metrics metrics-three">
          <Metric
            label="Notas 4–5 del concepto"
            value={pct(current.study.highConcept)}
            detail={baseLabel(current.study.concept)}
            icon={Sparkles}
            source="intencion_consumo.csv · aceptacion"
            explanation={explanations.high}
          />
          <Metric
            label="Identidad preferida"
            value={
              preferred(
                question(c, current.site, "preferencias_diseno", "identidad"),
              ) ?? "Sin datos"
            }
            detail={baseLabel(
              question(c, current.site, "preferencias_diseno", "identidad"),
            )}
            icon={Heart}
            source="preferencias_diseno.csv"
            explanation={explanations.identity}
          />
          <Metric
            label="Comprensión y asociación"
            value="No disponible"
            detail="No hay una pregunta directa identificada"
            icon={Target}
            source="Cuestionario original pendiente"
            explanation={explanations.comprehension}
          />
        </div>
        <BrandingGuide catalog={c} site={current.site} />
        <div className="chart-grid">
          <QuestionChart
            catalog={c}
            site={current.site}
            q={current.study.concept}
            title="Valoración del concepto"
          />
          <QuestionChart
            catalog={c}
            site={current.site}
            q={question(c, current.site, "intencion_consumo", "diferenciacion")}
            title="Diferenciación percibida"
          />
          {comparison(
            "highConcept",
            "Concepto entre sedes",
            "Notas 4 y 5 / base de la pregunta × 100. Se mantiene esta agrupación de la comparación regional existente; no se asigna un significado favorable sin validar la escala.",
          )}
        </div>
      </div>
    );
  }

  return null;
}
