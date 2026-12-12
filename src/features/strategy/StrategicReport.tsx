"use client";
import { useState } from "react";
import { Prediction } from "@/features/prediction/Prediction";
import { PackageResults } from "@/features/prediction/PackageResults";
import { SurveyComparison } from "./SurveyComparison";
import { PeruSelector } from "@/features/analysis/PeruSelector";
import Link from "next/link";
import {
  Heart,
  Sparkles,
  Wallet,
  TrendingUp,
  Clock3,
  Target,
} from "lucide-react";
import type { Catalog } from "@/types/data";
import { useWorkspace } from "@/components/layout/WorkspaceProvider";
import { Metric } from "@/components/cards/Metric";
import { ChartCard } from "@/components/charts/ChartCard";
import { bars, lines } from "@/components/charts/options";
import { SimpleExpenseEditor } from "@/features/prediction/SimpleExpenseEditor";
import { QuestionChart } from "@/features/analysis/QuestionChart";
import { BrandingGuide, brandingExplanations } from "./BrandingGuide";
import { BrandingQuestions } from "./BrandingQuestions";
import {
  baseLabel,
  preferred,
  question,
  questions,
  rate,
  normalizeLabel,
  groupTitles,
} from "@/features/analysis/data";
import { surveyMall, rows } from "@/features/analysis/commercialData";
import { money, percent } from "@/utils/format";
import { profitMargin } from "@/utils/financial/engine";
import {
  reportSites,
  reportAlternative,
  strategicDecision,
  criteriaError,
  decisionCriteriaFromCSV,
  type Alternative,
  type DecisionCriteria,
} from "./data";

const pct = (v: number | null | undefined) =>
  v == null ? "Sin datos" : percent(v);
const pen = (v: number | null | undefined) =>
  v == null ? "Pendiente" : money(v);
const financialSource =
  "gastos_prediccion.csv; condiciones_comerciales.csv; tarifas_propuestas.csv; escenario compartido de Predicción";

export function StrategicReport(props: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const workspace = useWorkspace();
  if (props.section === "comercial" || props.section === "branding")
    return (
      <>
        <PeruSelector
          sites={reportSites}
          selected={[props.city]}
          multiple={false}
          onChange={(sites) => {
            if (sites[0]) workspace.setCity(sites[0]);
          }}
        />
        <ExistingStrategicReport {...props} />
      </>
    );
  if (props.section === "comparacion-resultados")
    return (
      <SurveyComparison
        key={props.section}
        catalog={props.catalog}
        city={props.city}
        branding={false}
      />
    );
  if (props.section === "conclusiones")
    return (
      <PackageResults
        key={props.city}
        catalog={props.catalog}
        city={props.city}
      />
    );
  if (
    props.catalog.resultados_rentabilidad &&
    props.catalog.resultados_paquetes &&
    ["viabilidad", "consolidado", "decision", "conclusiones"].includes(
      props.section,
    )
  )
    return (
      <>
        <Prediction
          key={props.city}
          catalog={props.catalog}
          city={props.city}
          individual
          allIndicators={props.section === "consolidado"}
          section={
            props.section === "consolidado" || props.section === "decision"
              ? "comparativo"
              : "rentabilidad"
          }
        />
      </>
    );
  return <ExistingStrategicReport {...props} />;
}
function ExistingStrategicReport({
  catalog: c,
  city,
  section,
}: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const w = useWorkspace();
  const [topic, setTopic] = useState("comportamiento_consumidor|factores");
  const alternatives = reportSites.map((site) => {
    const mall = surveyMall[site],
      moduleId =
        w.commercialSelection.modules[mall] ??
        String(
          rows(c, "ubicaciones_comerciales").find((r) => r.mall_id === mall)
            ?.modulo_id ?? "",
        );
    return reportAlternative(
      c,
      site,
      moduleId,
      w.drafts[`${mall}|${moduleId}`],
    );
  });
  const current = alternatives.find((a) => a.site === city) ?? alternatives[0];
  const criteria = decisionCriteriaFromCSV(c, w.report.criteria);
  const decision = strategicDecision(alternatives, { ...w.report, criteria });
  const changeLocation = (site: string, moduleId?: string) => {
    const mall = surveyMall[site];
    w.setCity(site);
    w.setCommercialSelection((v) => ({
      ...v,
      malls: { ...v.malls, [site]: mall },
      modules: moduleId ? { ...v.modules, [mall]: moduleId } : v.modules,
    }));
  };
  const detailLink = (
    site: string,
    area: string,
    label: string,
    prediction = false,
    moduleId?: string,
  ) =>
    prediction ? (
      <Link
        className="button button-secondary"
        href="/informe/viabilidad/"
        title={area ? label : undefined}
        onClick={() => changeLocation(site, moduleId)}
      >
        {label}
      </Link>
    ) : null;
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
  const leader = (dimension: "positive" | "highConcept") => {
    const values = alternatives.filter((a) => a.study[dimension] !== null);
    if (!values.length) return "Sin datos comparables";
    const max = Math.max(...values.map((a) => a.study[dimension]!));
    return (
      values
        .filter((a) => a.study[dimension] === max)
        .map((a) => a.site)
        .join(" / ") + ` (${pct(max)})`
    );
  };
  const readiness = alternatives.filter(
    (a) => a.model?.netComplete && a.model.cashComplete,
  ).length;
  const highestRoi = decision.sameBasis
    ? Math.max(...alternatives.map((a) => a.model!.result.roi!))
    : null;
  const nextSteps = (
    <section className="chart-card commercial-card">
      <h2>Conclusiones y próximos pasos</h2>
      <ul className="report-list">
        <li>Mayor intención declarada: {leader("positive")}.</li>
        <li>
          {readiness === 6
            ? "Las seis sedes tienen cobertura contable declarada; revisa bases comparables y restricciones antes de decidir."
            : `${readiness} de 6 sedes tienen un escenario económico con cobertura contable. Completa los pendientes en la evaluación económica.`}
        </li>
        <li>
          {highestRoi === null
            ? "Las mejores condiciones de rentabilidad siguen pendientes: se requieren seis escenarios completos y comparables."
            : `Mayor ROI bajo escenarios comparables: ${alternatives
                .filter((a) => a.model!.result.roi === highestRoi)
                .map((a) => a.site)
                .join(
                  " / ",
                )} (${pct(highestRoi)}). Este indicador por sí solo no determina la recomendación.`}
        </li>
        <li>
          {decision.recommended.length
            ? `Selección condicionada: ${decision.recommended.map((d) => d.alternative.site).join(" y ")}.`
            : `Recomendación pendiente: ${decision.pending}`}
        </li>
        <li>
          Confirmar cotizaciones vigentes, bases de renta, impuestos, capacidad,
          planos e identidad de las observaciones. Realizar un piloto para
          contrastar tráfico y conversión estimados.
        </li>
        <li>
          Comprensión y asociación de marca no están medidas directamente.
          Obtener el cuestionario original y validar los anclajes; una
          preferencia de logotipo no mide comprensión.
        </li>
      </ul>
    </section>
  );

  if (section === "conclusiones")
    return <div className="analysis-view strategic-report">{nextSteps}</div>;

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
          <div className="report-actions">
            {detailLink(
              current.site,
              "comportamiento",
              "Profundizar en comportamiento",
            )}
            {detailLink(current.site, "precios", "Ver precios y paquetes")}
            {detailLink(current.site, "voz", "Escuchar al consumidor")}
          </div>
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
  if (section === "viabilidad") {
    const a = current,
      m = a.model;
    const review = w.report.reviews[a.key] ?? a.reviewFromCSV,
      currentReview = review?.signature === a.signature;
    const setReview = (key: "documents" | "operations", value: boolean) =>
      w.setReport((v) => ({
        ...v,
        reviews: {
          ...v.reviews,
          [a.key]: {
            signature: a.signature,
            documents: currentReview ? review.documents : false,
            operations: currentReview ? review.operations : false,
            [key]: value,
          },
        },
      }));
    return (
      <div className="analysis-view strategic-report">
        <section className="chart-card commercial-card">
          <label className="select-field">
            Alternativa comercial
            <select
              aria-label="Alternativa comercial"
              value={a.moduleId}
              onChange={(e) => changeLocation(a.site, e.target.value)}
            >
              {rows(c, "ubicaciones_comerciales")
                .filter((r) => r.mall_id === a.mall)
                .map((r) => (
                  <option key={String(r.modulo_id)} value={String(r.modulo_id)}>
                    {String(r.modulo_id)} ·{" "}
                    {r.area_propuesta_m2 ?? "área pendiente"} m²
                  </option>
                ))}
            </select>
          </label>
          <p className="footnote">
            {a.site} · {a.mall} / {a.moduleId}
          </p>
          <SimpleExpenseEditor
            catalog={c}
            mall={a.mall}
            moduleId={a.moduleId}
          />
        </section>
        <div className="metrics">
          <Metric
            label="Ingresos mensuales estimados"
            value={pen(a.first?.revenue)}
            detail="Clientes diarios × días de atención × tarifa por sesión"
            icon={Wallet}
            source={financialSource}
          />
          <Metric
            label={
              m?.netComplete
                ? "Utilidad neta estimada"
                : "Saldo mensual estimado"
            }
            value={pen(a.first?.net)}
            detail={
              m?.netComplete
                ? "Primer mes · cobertura contable declarada"
                : "Ingresos menos el gasto mensual total que ingresaste"
            }
            icon={TrendingUp}
            source={financialSource}
          />
          <Metric
            label="Clientes estimados por día"
            value={
              m
                ? m.demandDaily.toLocaleString("es-PE", {
                    maximumFractionDigits: 2,
                  })
                : "Pendiente"
            }
            detail="Personas que pasan × porcentaje que compraría / 100"
            icon={Target}
            source="observacion_sedes.csv; modelo de Predicción"
          />
        </div>
        <p className="footnote">
          Saldo mensual = ingresos − gasto mensual. Solo se descuentan los
          conceptos que hayas incluido en ese total; no se presenta como
          utilidad neta contable sin confirmar impuestos y depreciación.
        </p>
        {m ? (
          <>
            <div className="metrics">
              {a.economicCompliance.configured && (
                <Metric
                  label="Cumplimiento de metas económicas"
                  value={pct(a.economicCompliance.score)}
                  detail={`3 metas: margen, ROI y recuperación. ${a.economicCompliance.confirmed ? "Criterios confirmados en CSV" : "Criterios propuestos, pendientes de confirmar"}. No es probabilidad de éxito.`}
                  icon={Target}
                  source="entradas_simulador.csv · margen_minimo_pct, roi_objetivo_pct, recuperacion_max_meses"
                />
              )}
              <Metric
                label={m.netComplete ? "ROI estimado" : "Retorno del escenario"}
                value={pct(m.result.roi)}
                detail={`${m.p.months} meses · saldo acumulado / inversión ×100; estimación con tu presupuesto`}
                icon={TrendingUp}
                source={financialSource}
              />
              <Metric
                label={
                  m.netComplete
                    ? "Margen neto estimado"
                    : "Margen del escenario"
                }
                value={
                  m.netComplete
                    ? pct(a.margin)
                    : pct(
                        a.first
                          ? profitMargin(a.first.net, a.first.revenue)
                          : null,
                      )
                }
                detail="Saldo / ingresos del primer mes ×100; depende de los gastos incluidos"
                icon={TrendingUp}
                source={financialSource}
              />
              <Metric
                label={
                  m.cashComplete
                    ? "Recuperación de inversión"
                    : "Recuperación según presupuesto"
                }
                value={
                  m.result.payback === null
                    ? `No en ${m.p.months} meses`
                    : `${m.result.payback.toLocaleString("es-PE", { maximumFractionDigits: 2 })} meses`
                }
                detail={
                  m.cashComplete
                    ? "Flujo de caja del inversionista"
                    : "Aproximación: supone que el saldo estimado equivale a efectivo disponible"
                }
                icon={Clock3}
                source={financialSource}
              />
              <Metric
                label="Ventas para cubrir el gasto mensual"
                value={
                  m.breakEven
                    ? `${m.breakEven.sessions.toLocaleString("es-PE")} sesiones/mes`
                    : "Pendiente"
                }
                detail="Gasto mensual ingresado / tarifa por sesión; redondeado hacia arriba"
                icon={Target}
                source={financialSource}
              />
            </div>
            <ChartCard
              title="Ingresos y resultado del escenario"
              subtitle={`${m.p.months} meses desde ${m.startMonth} · ${m.plans[0].name} · tarifa ${money(m.price)}`}
              option={lines(
                m.result.months.map((r) => `Mes ${r.month}`),
                [
                  {
                    name: "Ingresos",
                    values: m.result.months.map((r) => r.revenue),
                  },
                  {
                    name: m.netComplete
                      ? "Utilidad estimada"
                      : "Saldo estimado",
                    values: m.result.months.map((r) => r.net),
                  },
                ],
              )}
              rows={m.result.months.map((r) => ({
                Mes: r.month,
                Ingresos: r.revenue,
                Resultado: r.net,
              }))}
              source={financialSource}
              explanation="Proyección mensual de ingresos y saldo con tu tarifa, demanda y gasto total. Los importes cambian cuando editas esos valores."
              insight={`Saldo acumulado en ${m.p.months} meses: ${pen(a.last?.accumulatedProfit)}. Es una estimación con tu presupuesto; los gastos no incluidos pueden reducirlo.`}
            />
          </>
        ) : (
          <section className="chart-card commercial-card">
            <h2>Completa los cinco datos para calcular</h2>
            <p>
              Inversión total, gasto mensual total, personas que pasan,
              porcentaje que compraría y días de atención. No hace falta
              completar un detalle de gastos.
            </p>
            <details>
              <summary>Ver datos por completar</summary>
              <p>{a.error}</p>
            </details>
          </section>
        )}
        <details className="chart-card commercial-card simple-location-conditions">
          <summary>Condiciones del local y validaciones (opcional)</summary>
          <p>
            Alquiler mínimo documentado:{" "}
            {pen(a.location.condition?.renta_minima_pen as number | null)}.
            Cotización: {String(a.location.condition?.estado ?? "pendiente")}.
            Los supuestos y valores personalizados siguen identificados en
            Predicción.
          </p>
          <ul className="report-list">
            {a.risks.map((r, i) => (
              <li key={i}>{r}</li>
            ))}
          </ul>
          <label className="report-check">
            <input
              type="checkbox"
              checked={Boolean(currentReview && review.documents)}
              onChange={(e) => setReview("documents", e.target.checked)}
            />
            Confirmo que revisé la vigencia contractual, el tarifario y las
            discrepancias documentales de esta alternativa.
          </label>
          <label className="report-check">
            <input
              type="checkbox"
              checked={Boolean(currentReview && review.operations)}
              onChange={(e) => setReview("operations", e.target.checked)}
            />
            Confirmo que validé la capacidad, el layout y las restricciones
            operativas de esta alternativa.
          </label>
          <p className="footnote">
            Estas confirmaciones de sesión caducan si cambia el escenario. No
            cambian los documentos ni convierten la capacidad desconocida del
            modelo en una capacidad calculada.
          </p>
          {detailLink(a.site, "ubicaciones", "Revisar evidencia de ubicación")}
        </details>
      </div>
    );
  }
  if (["consolidado", "decision"].includes(section)) {
    const update = (key: keyof DecisionCriteria, value: string | boolean) =>
      w.setReport((v) => ({
        ...v,
        criteria: {
          ...criteria,
          [key]: value,
          ...(key === "accepted" ? {} : { accepted: false }),
        },
      }));
    const financial = alternatives.flatMap((a) =>
      a.model?.netComplete
        ? [
            {
              name: `${a.site} · ${a.moduleId}`,
              value: a.last!.accumulatedProfit,
              count: 0,
            },
          ]
        : [],
    );
    if (section === "consolidado")
      return (
        <div className="analysis-view strategic-report">
          <div className="chart-grid">
            {comparison(
              "positive",
              "Inteligencia comercial por sede",
              "Intención positiva declarada / base de la pregunta ×100. No equivale a conversión de pago.",
            )}
          </div>
          {financial.length > 0 ? (
            <ChartCard
              title="Rentabilidad por alternativa"
              subtitle="Resultado acumulado de los escenarios configurados"
              option={bars(financial, true, "")}
              rows={financial.map((d) => ({
                Sede: d.name,
                Resultado: d.value,
              }))}
              source={financialSource}
              explanation="Muestra el resultado económico del escenario seleccionado por sede; sin escenarios comparables, no constituye un ranking definitivo."
            />
          ) : (
            <p className="notice">
              La comparación de rentabilidad está pendiente de completar los
              escenarios económicos.
            </p>
          )}
          <LocationCards
            alternatives={alternatives}
            onConfigure={(a) => changeLocation(a.site, a.moduleId)}
          />
        </div>
      );
    return (
      <div className="analysis-view strategic-report">
        <section className="chart-card commercial-card">
          <h2>Criterios de decisión propuestos</h2>
          <p>
            Sin pesos predeterminados. La encuesta y las finanzas son
            dimensiones independientes. Los criterios no sustituyen una
            validación comercial.
          </p>
          <details className="report-criteria">
            <summary>Configurar metodología y umbrales</summary>
            <p>
              La intención de consumo usa su porcentaje original (0–100).
              Economía = ROI / ROI objetivo ×100, limitado a 0–100. Puntaje =
              suma de peso × dimensión / suma de pesos. Los datos faltantes
              bloquean la selección; no se reemplazan por cero. El concepto y el
              diseño se revisan en Branding y no entran a este puntaje.
            </p>
            <div className="parameter-fields">
              {(
                [
                  ["commerce", "Peso de inteligencia comercial"],
                  ["economics", "Peso de rentabilidad"],
                  ["minIntent", "Intención mínima (%)"],
                  ["roiTarget", "ROI objetivo del horizonte (%)"],
                ] as const
              ).map(([key, label]) => (
                <label className="number-field" key={key}>
                  {label}
                  <input
                    type="number"
                    min={key === "roiTarget" ? 0.01 : 0}
                    max={key === "roiTarget" ? undefined : 100}
                    step="any"
                    value={criteria[key]}
                    onChange={(e) => update(key, e.target.value)}
                  />
                </label>
              ))}
            </div>
            <label className="report-check">
              <input
                type="checkbox"
                checked={criteria.accepted}
                onChange={(e) => update("accepted", e.target.checked)}
              />
              Acepto estos pesos, umbrales y el filtro financiero como criterios
              de decisión para esta sesión.
            </label>
            <p className="footnote">
              Filtro financiero propuesto: inversión positiva, cobertura
              contable completa, utilidad positiva durante todos los meses y
              recuperación dentro del horizonte. Se exige confirmar documentos y
              restricciones por módulo. Elige otra alternativa comercial desde
              Viabilidad económica si corresponde.
            </p>
            <p role="status">
              {criteriaError(criteria) ||
                "Criterios configurados; recomendación sujeta a datos y confirmaciones."}
            </p>
          </details>
        </section>
        <section className="chart-card commercial-card">
          <h2>
            {decision.recommended.length
              ? "Dos sedes para continuar, bajo los criterios elegidos"
              : "Selección de dos sedes pendiente"}
          </h2>
          {decision.pending && <p role="status">{decision.pending}</p>}
          <p>
            {decision.candidates.length} sedes cumplen actualmente los filtros
            individuales configurados. Se requieren seis escenarios comparables
            y revisados para concluir la selección.
          </p>
          {decision.recommended.map(({ alternative: a, score }) => (
            <article className="report-recommendation" key={a.key}>
              <h3>
                {a.site} · {a.moduleId}
              </h3>
              <p>
                Puntaje condicionado: {score.toFixed(2)} / 100. Intención{" "}
                {pct(a.study.positive)}; inversión{" "}
                {pen(a.model!.result.investment)}; ROI{" "}
                {pct(a.model!.result.roi)}; utilidad primer mes{" "}
                {pen(a.first!.net)}.
              </p>
              <p>
                Ventaja comercial observada:{" "}
                {a.study.leaders || "consultar preferencias"}. Oportunidad:
                contrastar {a.study.price ?? "el precio preferido"} con la
                tarifa del escenario en un piloto. Su puntaje cumple el corte
                comparativo bajo los pesos seleccionados; no representa
                probabilidad de éxito.
              </p>
              <p>Riesgos: {a.risks.join("; ")}</p>
              {detailLink(
                a.site,
                "financiero",
                "Revisar escenario recomendado",
                true,
                a.moduleId,
              )}
            </article>
          ))}
        </section>
        {decision.candidates.length > 0 && (
          <ChartCard
            title="Puntajes condicionados de sedes elegibles"
            subtitle="Criterios configurados · no es una recomendación definitiva si existen pendientes"
            option={bars(
              decision.candidates.map((d) => ({
                name: d.alternative.site,
                value: d.score,
                count: 0,
              })),
              true,
              "",
            )}
            rows={decision.candidates.map((d) => ({
              Sede: d.alternative.site,
              Puntaje: d.score,
            }))}
            source="Encuesta, escenario de Predicción y criterios de decisión de esta sesión"
            explanation="Se incluyen únicamente las alternativas que cumplen viabilidad, umbrales y revisiones individuales. El orden depende de los pesos elegidos; no se imputan datos faltantes."
          />
        )}
      </div>
    );
  }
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

function LocationCards({
  alternatives,
  onConfigure,
}: {
  alternatives: Alternative[];
  onConfigure: (a: Alternative) => void;
}) {
  return (
    <section aria-label="Evaluación de las seis sedes" className="report-sites">
      {alternatives.map((a) => (
        <article
          className="chart-card commercial-card report-site"
          key={a.key}
          data-site={a.mall}
        >
          <span className="eyebrow">
            {a.mall} / {a.moduleId}
          </span>
          <h2>{a.site}</h2>
          <p>
            Intención de consumo: <strong>{pct(a.study.positive)}</strong>.
          </p>
          <p>
            {a.model?.netComplete
              ? `Escenario: ${a.draft.months} meses desde ${a.model.startMonth}. Utilidad inicial ${pen(a.first?.net)}; ROI ${pct(a.model.result.roi)}.`
              : `Economía pendiente. Gasto inicial ${a.cost.initial.status.toLowerCase()}; mensual ${a.cost.monthly.status.toLowerCase()}.`}
          </p>
          <p className="footnote">{a.risks[0]}.</p>
          <div className="report-actions">
            <Link
              className="button button-secondary"
              href="/informe/viabilidad/"
              onClick={() => onConfigure(a)}
            >
              Evaluar alternativa
            </Link>
          </div>
        </article>
      ))}
    </section>
  );
}
