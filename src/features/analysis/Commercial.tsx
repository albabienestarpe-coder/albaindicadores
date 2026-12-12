"use client";
import { useState } from "react";
import type { Catalog } from "../../types/data";
import { EvidenceVisual } from "./EvidenceVisual";
import { ChartCard } from "../../components/charts/ChartCard";
import { bars } from "../../components/charts/options";
import { Empty } from "../../components/common/Empty";
import {
  rows,
  mallFor,
  locations,
  traffic,
  divide,
  surveyMall,
  globalIntent,
  competitorBrands,
} from "./commercialData";
import { question, rate, isPositive, preferred } from "./data";
const fmt = (v: unknown): string =>
  v === null || v === undefined || v === ""
    ? "No disponible"
    : typeof v === "number"
      ? new Intl.NumberFormat("es-PE", { maximumFractionDigits: 2 }).format(v)
      : String(v);
export function CommercialSummary({ catalog: c }: { catalog: Catalog }) {
  const g = globalIntent(c),
    rents = rows(c, "condiciones_comerciales").flatMap((r) =>
      typeof r.renta_minima_pen === "number" ? [r.renta_minima_pen] : [],
    );
  return (
    <EvidenceVisual
      title="Cobertura y contexto comercial global"
      source="indicadores_regionales.csv; intencion_consumo.csv; centros_comerciales.csv; ubicaciones_comerciales.csv; competencia.csv; condiciones_comerciales.csv; validaciones_documentales.csv"
      formula="Sedes y módulos: identificadores únicos. Intención global: suma de respuestas positivas / suma de bases independientes por sede × 100. Alquiler: mínimo y máximo cotizados."
      data={[
        {
          sedes_encuestadas: new Set(
            rows(c, "indicadores_regionales").map((r) => r.ciudad),
          ).size,
          centros_evaluados: rows(c, "centros_comerciales").length,
          ubicaciones: locations(c).length,
          marcas_identificadas: competitorBrands(c),
          intencion_global_pct: g.value,
          respuestas_positivas: g.count,
          base_intencion: g.base,
          alquiler_minimo_pen: rents.length ? Math.min(...rents) : null,
          alquiler_maximo_pen: rents.length ? Math.max(...rents) : null,
          incidencias_documentales: rows(c, "validaciones_documentales").length,
          periodos_desconocidos: rows(c, "centros_comerciales").filter(
            (r) => traffic(r).monthly === null,
          ).length,
        },
      ]}
    />
  );
}
export function Tariffs({
  catalog: c,
  site,
}: {
  catalog: Catalog;
  site: string;
}) {
  const mall = mallFor(c, site);
  const data = [
    ...rows(c, "tarifas_propuestas").map((r) => ({
      origen: "Propuesta Alba (hipótesis)",
      plan: r.plan,
      precio_pen: r.precio_pen,
      duracion_min: r.duracion_min,
      precio_minuto: divide(r.precio_pen, r.duracion_min),
      estado: r.estado,
      fuente: r.fuente,
    })),
    ...rows(c, "competencia")
      .filter((r) => r.mall_id === mall?.mall_id)
      .map((r) => ({
        origen: "Competencia observada",
        plan: r.competidor,
        precio_pen: r.precio_pen,
        duracion_min: r.duracion_min,
        precio_minuto: divide(r.precio_pen, r.duracion_min),
        estado: r.nota,
        fuente: "competencia.csv",
      })),
    ...rows(c, "preferencias_paquetes")
      .filter((r) => r.ciudad === site)
      .map((r) => ({
        origen: "Preferencia declarada",
        plan: r.categoria,
        precio_pen: r.precio,
        duracion_min: r.duracion,
        precio_minuto: divide(r.precio, r.duracion),
        estado: `${r.conteo} respuestas / base ${r.base}`,
        fuente: "preferencias_paquetes.csv",
      })),
  ];
  return (
    <EvidenceVisual
      title="Tarifas, duración y paquetes"
      data={data}
      source="tarifas_propuestas.csv; competencia.csv; preferencias_paquetes.csv"
      formula="Precio por minuto = precio PEN / duración en minutos (solo con duración > 0)."
      limitations="Las preferencias no son ventas ni elasticidad validada. Las tarifas Alba son hipótesis del Canvas; confirmar tarifario. No se imputan tarifas desconocidas."
    />
  );
}
export function Commercial({
  catalog: c,
  site,
  section,
}: {
  catalog: Catalog;
  site: string;
  section: string;
}) {
  const mall = mallFor(c, site),
    id = String(mall?.mall_id ?? "");
  const scoped = (name: string) =>
    rows(c, name).filter((r) => r.mall_id === id);
  if (section === "hipotesis") return <Hypotheses catalog={c} site={site} />;
  if (!mall)
    return (
      <Empty
        title="Sin correspondencia comercial"
        text="Esta sede no tiene un centro comercial vinculado."
      />
    );
  if (section === "competencia")
    return (
      <div className="analysis-view">
        <EvidenceVisual
          title={`Competencia · ${site}`}
          source="competencia.csv"
          formula="Precio por minuto = precio / duración. Marcas: nombres únicos identificados; puntos y sillones se conservan por observación."
          data={scoped("competencia").map((r) => ({
            ...r,
            precio_por_minuto: divide(r.precio_pen, r.duracion_min),
          }))}
        />
        <p className="notice">
          {competitorBrands(c, id)} marcas identificadas en la sede. Los
          operadores sin nombre no se cuentan como marcas. Los puntos
          comerciales y sillones son magnitudes diferentes; los recuentos no
          aseguran un censo exhaustivo.
        </p>
        <Tariffs catalog={c} site={site} />
      </div>
    );
  if (section === "ubicaciones")
    return (
      <div className="analysis-view">
        <EvidenceVisual
          title={`Módulos comparables · ${site}`}
          source="ubicaciones_comerciales.csv; observacion_sedes.csv; condiciones_comerciales.csv"
          formula="Costo mensual por m² = renta mínima mensual / área propuesta. No incluye gastos adicionales ni IGV. Provisional si hay discrepancia de metraje."
          data={locations(c, id).map(
            ({ row: r, condition: k, observation: o, cost, provisional }) => ({
              modulo: r.modulo_id,
              area_propuesta_m2: r.area_propuesta_m2,
              area_observada_m2: r.area_observada_m2,
              nivel: r.nivel,
              renta_minima_pen: k?.renta_minima_pen ?? null,
              costo_m2_pen: cost,
              advertencia: provisional
                ? "Metraje inconsistente: resultado provisional"
                : "Cotización pendiente de confirmar",
              sillones_estimados: o?.sillones_estimados ?? null,
              visibilidad: o?.visibilidad ?? null,
              accesibilidad: o?.acceso ?? null,
              circulacion: o?.circulacion ?? null,
              iluminacion: o?.iluminacion ?? null,
              ventilacion: o?.ventilacion ?? null,
              comodidad: o?.comodidad ?? null,
              limitaciones_y_oportunidades: o?.limitaciones ?? r.nota,
              estado: k?.estado ?? null,
            }),
          )}
        />
        <EvidenceVisual
          title="Observaciones de sede (conservar vínculo original)"
          data={scoped("observacion_sedes")}
          source="observacion_sedes.csv"
          limitations="Una observación sin modulo_id no se asigna a un módulo. Cajamarca tiene identidad pendiente; Huancayo tiene módulo pendiente de confirmar."
        />
        <Quality catalog={c} mall={id} />
      </div>
    );
  const comparable = rows(c, "centros_comerciales").filter(
    (r) => traffic(r).monthly !== null,
  );
  return (
    <div className="analysis-view">
      <EvidenceVisual
        title={`Afluencia comercial · ${site}`}
        source="centros_comerciales.csv"
        formula="Promedio mensual: visitas mensuales publicadas o visitas anuales / 12, con periodo confirmado. Promedio diario: requiere fechas y días exactos; no disponible en las fuentes actuales."
        data={[
          {
            ...mall,
            visitas_mensuales: traffic(mall).monthly,
            visitas_diarias: traffic(mall).daily,
          },
        ]}
      />
      <p className="notice">
        Las visitas son entradas al centro comercial; pueden incluir visitas
        repetidas. No representan personas únicas ni clientes de Alba. No se
        normalizan periodos desconocidos.
      </p>
      <ChartCard
        title="Afluencia con periodo comparable"
        subtitle="Solo periodos mensuales confirmados"
        source="centros_comerciales.csv"
        explanation="Se comparan únicamente cifras mensuales o equivalentes anuales confirmadas; los periodos desconocidos se excluyen."
        option={bars(
          comparable.map((r) => ({
            name: String(r.centro_comercial),
            value: traffic(r).monthly!,
            count: 0,
          })),
          true,
        )}
        rows={comparable.map((r) => ({
          Centro: String(r.centro_comercial),
          "Visitas mensuales": traffic(r).monthly!,
        }))}
        insight={`${comparable.length} centros tienen periodo confirmado; ${rows(c, "centros_comerciales").length - comparable.length} no permiten esta comparación.`}
      />
      <PeakHours catalog={c} mall={id} />
      <Quality catalog={c} mall={id} />
    </div>
  );
}
function PeakHours({ catalog: c, mall }: { catalog: Catalog; mall: string }) {
  const [compare, setCompare] = useState(false);
  const data = rows(c, "horarios_afluencia").filter(
    (r) => compare || r.mall_id === mall,
  );
  const hour = (s: unknown) => {
    const [h, m] = String(s).split(":").map(Number);
    return h + m / 60;
  };
  return (
    <>
      <label className="commercial-toggle">
        <input
          type="checkbox"
          checked={compare}
          onChange={(e) => setCompare(e.target.checked)}
        />{" "}
        Comparar horarios de todos los centros
      </label>
      <ChartCard
        title="Horarios de mayor circulación"
        subtitle="Observaciones cualitativas · hora del día"
        source="horarios_afluencia.csv"
        explanation="Cada intervalo marca un horario observado de mayor circulación; su longitud no representa cantidad de visitantes. Los intervalos sin fin se muestran solo en el detalle adjunto."
        option={{
          tooltip: { trigger: "axis" },
          grid: { left: 65, right: 30, bottom: 40, top: 20 },
          xAxis: { type: "value", min: 0, max: 24 },
          yAxis: { type: "category", data: data.map((r) => String(r.mall_id)) },
          series: [
            {
              type: "bar",
              stack: "time",
              silent: true,
              itemStyle: { color: "transparent" },
              data: data.map((r) => (r.fin ? hour(r.inicio) : null)),
            },
            {
              type: "bar",
              stack: "time",
              itemStyle: { color: "#b493e5" },
              data: data.map((r) =>
                r.fin ? hour(r.fin) - hour(r.inicio) : null,
              ),
            },
          ],
        }}
        rows={data.map((r) => ({
          Centro: String(r.mall_id),
          Inicio: fmt(r.inicio),
          Fin: fmt(r.fin),
          Nota: fmt(r.nota),
        }))}
        insight="Las franjas describen circulación cualitativa. Revisar notas sobre horarios de cierre e identidad de sede."
      />
      <EvidenceVisual
        title="Detalle de horarios y reservas"
        data={data}
        source="horarios_afluencia.csv"
      />
    </>
  );
}
export function Quality({
  catalog: c,
  mall,
}: {
  catalog: Catalog;
  mall?: string;
}) {
  const validations = rows(c, "validaciones_documentales").filter(
    (r) => !mall || r.mall_id === mall || r.mall_id === "ALL",
  );
  const missing = rows(c, "centros_comerciales")
    .filter((r) => (!mall || r.mall_id === mall) && traffic(r).monthly === null)
    .map((r) => ({
      mall_id: r.mall_id,
      campo: "Periodo de afluencia",
      valor_fuente_1: r.visitas_reportadas,
      valor_fuente_2: r.periodo,
      accion: "Confirmar periodo y fechas de referencia",
    }));
  const capacity = locations(c, mall)
    .filter((l) => l.observation?.sillones_estimados == null)
    .map((l) => ({
      mall_id: l.row.mall_id,
      campo: `Capacidad ${l.row.modulo_id}`,
      valor_fuente_1: null,
      valor_fuente_2: null,
      accion: "Confirmar capacidad y plano del módulo",
    }));
  return (
    <EvidenceVisual
      title="Calidad de la información"
      data={[...validations, ...missing, ...capacity]}
      source="validaciones_documentales.csv; centros_comerciales.csv; observacion_sedes.csv"
      limitations="Se conservan ambos valores originales. Las fuentes individuales de cada discrepancia no están identificadas en el CSV; no se atribuyen documentos por inferencia."
    />
  );
}
export function CommercialRegional({
  catalog: c,
  selected,
}: {
  catalog: Catalog;
  selected: string[];
}) {
  return (
    <section className="commercial-comparison">
      <h2>Comparación de encuestas y ubicaciones</h2>

      {selected.length < 2 ? (
        <p className="notice">Selecciona al menos dos sedes para comparar.</p>
      ) : (
        <EvidenceVisual
          title="Contexto regional y comercial"
          source="Encuestas; centros_comerciales.csv; ubicaciones_comerciales.csv; observacion_sedes.csv; condiciones_comerciales.csv; competencia.csv"
          formula="Cada porcentaje usa conteos y base de su pregunta. Costos: renta / área propuesta. Cada fila corresponde a un módulo; no sumar las encuestas repetidas entre módulos."
          data={selected.flatMap((site) => {
            const mall = mallFor(c, site),
              q = question(c, site, "intencion_consumo", "intencion"),
              loc = locations(c, surveyMall[site]);
            return (loc.length ? loc : [null]).map((l) => ({
              sede: site,
              cobertura: q.rows.length
                ? "Encuestada"
                : "Solo cotizada; sin encuestas",
              intencion_pct: rate(q, isPositive),
              base_intencion: q.bases.length === 1 ? q.bases[0] : null,
              interes_pct: rate(
                question(c, site, "intencion_consumo", "interes"),
                isPositive,
              ),
              precio_preferido: preferred(
                question(c, site, "preferencias_precios", "precio"),
              ),
              duracion_preferida: preferred(
                question(c, site, "preferencias_duracion", "duracion"),
              ),
              modulo: l?.row.modulo_id ?? null,
              visitas_reportadas: mall?.visitas_reportadas ?? null,
              periodo: mall?.periodo ?? null,
              visitas_mensuales: mall ? traffic(mall).monthly : null,
              renta_pen: l?.condition?.renta_minima_pen ?? null,
              costo_m2: l?.cost ?? null,
              provisional: l?.provisional ? "Sí" : "Cotización sin confirmar",
              marcas_identificadas: competitorBrands(c, surveyMall[site]),
              sillones_estimados: l?.observation?.sillones_estimados ?? null,
              condiciones_fisicas: l?.observation
                ? [
                    "visibilidad",
                    "acceso",
                    "circulacion",
                    "iluminacion",
                    "ventilacion",
                    "comodidad",
                  ]
                    .map((k) => `${k}: ${fmt(l.observation?.[k])}`)
                    .join("; ")
                : null,
            }));
          })}
        />
      )}
    </section>
  );
}
function Hypotheses({ catalog: c, site }: { catalog: Catalog; site: string }) {
  const evidence = [
    ...rows(c, "voz_consumidor"),
    ...rows(c, "comportamiento_consumidor"),
    ...rows(c, "intencion_consumo"),
    ...rows(c, "preferencias_duracion"),
    ...rows(c, "preferencias_paquetes"),
  ].filter((r) => r.ciudad === site);
  const [chosen, setChosen] = useState("");
  const hypotheses = rows(c, "hipotesis_comerciales"),
    current =
      hypotheses.find((r) => r.hipotesis_id === chosen) ?? hypotheses[0];
  // Exploratory crosswalk selects evidence only; it never establishes a validated hypothesis.
  const patterns: Record<string, RegExp> = {
    H1: /estres|interes/,
    H2: /comodidad/i,
    H3: /privacidad/i,
    H4: /paquete|precio/i,
    H5: /duracion/i,
    H6: /higiene|atención/i,
  };
  const pattern = patterns[String(current?.hipotesis_id)];
  const relevant = pattern
    ? evidence.filter((r) => pattern.test(`${r.grupo} ${r.categoria}`))
    : [];
  return (
    <div className="analysis-view">
      <label className="select-field">
        Hipótesis
        <select
          value={String(current?.hipotesis_id ?? "")}
          onChange={(e) => setChosen(e.target.value)}
        >
          {hypotheses.map((r) => (
            <option key={String(r.hipotesis_id)} value={String(r.hipotesis_id)}>
              {String(r.hipotesis)}
            </option>
          ))}
        </select>
      </label>
      <EvidenceVisual
        title="Validación de hipótesis comerciales"
        data={
          current
            ? [
                {
                  ...current,
                  estado: "Evidencia insuficiente",
                  criterio:
                    "Cruce exploratorio: no existe umbral ni pregunta directa validada para confirmar esta hipótesis.",
                },
              ]
            : []
        }
        source="hipotesis_comerciales.csv"
      />
      <details className="chart-card commercial-card">
        <summary>Criterios de evaluación</summary>
        <p>
          Respaldada por la evidencia: requiere medida directa, base válida y
          criterio de aceptación documentado antes de evaluar. Parcialmente
          respaldada: cumple solo una parte de un criterio previamente definido.
          No respaldada: evidencia directa suficiente incumple ese criterio.
          Evidencia insuficiente: faltan medida directa, base válida o criterio
          previo. Las fuentes actuales no definen umbrales; no se asignan
          conclusiones automáticamente. Las categorías de selección múltiple no
          se suman como personas distintas.
        </p>
      </details>
      <EvidenceVisual
        title={`Evidencia relacionada · ${site}`}
        data={relevant.map((r) => ({
          grupo: r.grupo,
          categoria: r.categoria,
          respuestas: r.conteo,
          base_valida: r.base,
          porcentaje:
            typeof r.conteo === "number" &&
            typeof r.base === "number" &&
            r.base > 0
              ? (r.conteo / r.base) * 100
              : null,
        }))}
        source="voz_consumidor.csv; comportamiento_consumidor.csv; intencion_consumo.csv; preferencias_duracion.csv; preferencias_paquetes.csv"
        formula="Porcentaje = conteo de la alternativa / base válida de su propia pregunta × 100."
        limitations="Correspondencia temática exploratoria, no prueba estadística de la hipótesis. Una mención no implica necesariamente acuerdo ni rechazo."
      />
    </div>
  );
}
