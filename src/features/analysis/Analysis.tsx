"use client";
import {
  Heart,
  Users,
  Wallet,
  Clock3,
  Info,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import type { Catalog } from "../../types/data";
import { Metric } from "../../components/cards/Metric";
import { Empty } from "../../components/common/Empty";
import { percent, integer } from "../../utils/format";
import { QuestionChart } from "./QuestionChart";
import { Design } from "./Design";
import { Voice } from "./Voice";
import { Regional } from "./Regional";
import { PublishedIndicators } from "./PublishedIndicators";
import {
  baseLabel,
  indicatorValue,
  isPositive,
  metric,
  metricRow,
  preferred,
  question,
  questions,
  rate,
} from "./data";

export function Analysis({
  catalog,
  city: site,
  section,
}: {
  catalog: Catalog;
  city: string;
  section: string;
}) {
  const intent = question(catalog, site, "intencion_consumo", "intencion");
  const interest = question(catalog, site, "intencion_consumo", "interes");
  const positive = rate(intent, isPositive),
    interestRate = rate(interest, isPositive);
  const prices = question(catalog, site, "preferencias_precios", "precio"),
    duration = question(catalog, site, "preferencias_duracion", "duracion");
  const factors = question(
    catalog,
    site,
    "comportamiento_consumidor",
    "factores",
  );
  const leaders = [...factors.data]
    .sort((a, b) => b.count - a.count)
    .slice(0, 2)
    .map((d) => d.name)
    .join(" y ");
  const n = metric(catalog, site, "validas"),
    records = metric(catalog, site, "registros");
  const displayRate = (value: number | null) =>
    value === null ? "Sin datos" : percent(value);
  const fallback = (id: string) => {
    const row = metricRow(catalog, site, id);
    return row ? indicatorValue(row) : "Sin datos";
  };
  const renderQuestions = (dataset: string) => {
    const all = questions(catalog, site, dataset);
    return all.length ? (
      <div className="chart-grid">
        {all.map((q) => (
          <QuestionChart key={q.group} catalog={catalog} site={site} q={q} />
        ))}
      </div>
    ) : (
      <Empty
        title="Sin respuestas publicadas"
        text="No hay preguntas disponibles para esta sede en el archivo seleccionado."
      />
    );
  };

  if (section === "comparacion")
    return (
      <div className="analysis-view">
        <Regional catalog={catalog} />
      </div>
    );
  if (section === "segmentacion")
    return (
      <div className="analysis-view">
        <div className="section-intro">
          <span className="eyebrow">Conoce a tus consumidores</span>
          <h2>Segmentación pendiente de validación.</h2>
          <p>
            Los archivos actuales no incluyen un modelo validado para describir
            segmentos.
          </p>
        </div>
        <Empty
          icon="layers"
          title="El modelo de segmentación aún no está disponible"
          text="La segmentación permanece pendiente hasta disponer de un modelo validado. No se generan perfiles ni atributos a partir de las otras preguntas del estudio."
        />
      </div>
    );
  if (section === "comportamiento")
    return (
      <div className="analysis-view">
        {renderQuestions("comportamiento_consumidor")}
      </div>
    );
  if (section === "precios")
    return (
      <div className="analysis-view">
        <div className="notice">
          <Info size={18} />
          <p>
            Preferencias declaradas, no tasas de conversión. Las respuestas
            abiertas y «Ninguna de las alternativas» se conservan como
            categorías; no se convierten en cero ni se excluyen de la base.
          </p>
        </div>
        <div className="chart-grid">
          {[
            ...questions(catalog, site, "preferencias_precios"),
            ...questions(catalog, site, "preferencias_duracion"),
            ...questions(catalog, site, "preferencias_paquetes"),
          ].map((q) => (
            <QuestionChart
              key={`${q.dataset}-${q.group}`}
              catalog={catalog}
              site={site}
              q={q}
            />
          ))}
        </div>
      </div>
    );
  if (section === "intencion")
    return (
      <div className="analysis-view">
        <div className="metrics metrics-three">
          <Metric
            label="Intención positiva"
            value={displayRate(positive)}
            detail={baseLabel(intent)}
            icon={Heart}
          />
          <Metric
            label="Interés positivo"
            value={displayRate(interestRate)}
            detail={baseLabel(interest)}
            icon={Users}
            color="pink"
          />
          <Metric
            label="Respuestas de intención"
            value={
              intent.bases.length === 1
                ? integer(intent.bases[0])
                : "Sin base única"
            }
            detail="Base exclusiva de esta pregunta"
            icon={MessageCircle}
            color="mint"
          />
        </div>
        <div className="notice">
          <Info size={18} />
          <p>
            La intención y el interés suman únicamente «Definitivamente sí» y
            «Probablemente sí» dentro de su propia pregunta. Las valoraciones
            numéricas del concepto y la diferenciación se muestran por separado.
          </p>
        </div>
        {renderQuestions("intencion_consumo")}
      </div>
    );
  if (section === "diseno") return <Design catalog={catalog} site={site} />;
  if (section === "voz")
    return <Voice key={site} catalog={catalog} site={site} />;

  return (
    <div className="analysis-view">
      <div className="overview-kicker">
        <span className="eyebrow">EL ESTUDIO, DE UN VISTAZO</span>
        <span>
          {records === null
            ? "Registros no disponibles"
            : `${integer(records)} registros`}
          {n === null ? "" : ` · ${integer(n)} respuestas de referencia`}
        </span>
      </div>
      <div className="metrics">
        <Metric
          label="Intención de consumo"
          value={displayRate(positive)}
          detail={baseLabel(intent)}
          icon={Heart}
        />
        <Metric
          label="Interés en el servicio"
          value={displayRate(interestRate)}
          detail={baseLabel(interest)}
          icon={Users}
          color="pink"
        />
        <Metric
          label="Precio preferido"
          value={preferred(prices) ?? fallback("precio")}
          detail={baseLabel(prices)}
          icon={Wallet}
          color="mint"
        />
        <Metric
          label="Duración preferida"
          value={preferred(duration) ?? fallback("duracion")}
          detail={baseLabel(duration)}
          icon={Clock3}
          color="yellow"
        />
      </div>
      <div className="insight-banner">
        <span className="insight-symbol">
          <Sparkles size={23} />
        </span>
        <div>
          <span className="eyebrow">UNA LECTURA DEL ESTUDIO</span>
          <h2>Las respuestas de {site}, en contexto.</h2>
          <p>
            {positive === null
              ? "No hay un agregado de intención disponible."
              : `${percent(positive)} declara intención positiva (${baseLabel(intent).toLowerCase()}).`}
            {leaders ? ` Los factores con más menciones son ${leaders}.` : ""}{" "}
            La intención declarada no garantiza ventas.
          </p>
        </div>
        <span className="outline-tag">Datos del estudio</span>
      </div>
      <div className="chart-grid">
        <QuestionChart
          catalog={catalog}
          site={site}
          q={intent}
          title="Intención de consumo"
          donut
        />
        <QuestionChart
          catalog={catalog}
          site={site}
          q={factors}
          title="Factores de compra"
        />
        <QuestionChart catalog={catalog} site={site} q={prices} />
        <QuestionChart catalog={catalog} site={site} q={duration} />
      </div>
      <PublishedIndicators catalog={catalog} site={site} />
    </div>
  );
}
