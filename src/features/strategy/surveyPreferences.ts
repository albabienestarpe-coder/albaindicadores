import type { Catalog } from "@/types/data";
import {
  question,
  normalizeLabel,
  type Question,
} from "@/features/analysis/data";

export const surveyTopics = [
  {
    id: "precio",
    label: "Precio preferido",
    dataset: "preferencias_precios",
    group: "precio",
  },
  {
    id: "duracion",
    label: "Duración preferida",
    dataset: "preferencias_duracion",
    group: "duracion",
  },
  {
    id: "identidad",
    label: "Identidad visual",
    dataset: "preferencias_diseno",
    group: "identidad",
  },
  {
    id: "logo",
    label: "Preferencia de logotipo",
    dataset: "preferencias_diseno",
    group: "logo",
  },
  {
    id: "sillon",
    label: "Modelo de sillón",
    dataset: "preferencias_diseno",
    group: "sillon",
  },
  {
    id: "isla",
    label: "Diseño de isla",
    dataset: "preferencias_diseno",
    group: "isla",
  },
  {
    id: "cantidad",
    label: "Cantidad de sillones",
    dataset: "preferencias_diseno",
    group: "cantidad",
  },
  {
    id: "distribucion",
    label: "Distribución del espacio",
    dataset: "preferencias_diseno",
    group: "distribucion",
  },
  {
    id: "elementos",
    label: "Elementos visuales",
    dataset: "preferencias_diseno",
    group: "elementos",
  },
  {
    id: "ubicacion",
    label: "Ubicación preferida",
    dataset: "preferencias_diseno",
    group: "ubicacion",
  },
] as const;
export function surveyComparison(
  catalog: Catalog,
  sites: string[],
  topicId: string,
) {
  const topic = surveyTopics.find((t) => t.id === topicId) ?? surveyTopics[0];
  return [...new Set(sites)].map((site) => {
    const q = question(catalog, site, topic.dataset, topic.group);
    return { site, q, leaders: questionLeaders(q) };
  });
}
export function averagePreferenceRanking(
  results: ReturnType<typeof surveyComparison>,
) {
  const alternatives = new Map(
    results.flatMap((r) =>
      r.q.data.map((d) => [normalizeLabel(d.name), d.name] as const),
    ),
  );
  const ranked = [...alternatives]
    .map(([key, name]) => {
      const values = results.map((r) => ({
        site: r.site,
        response: r.q.data.find((d) => normalizeLabel(d.name) === key),
      }));
      const missingSites = values.filter((v) => !v.response).map((v) => v.site);
      const average =
        results.length > 0 && missingSites.length === 0
          ? values.reduce((sum, v) => sum + v.response!.value, 0) /
            results.length
          : null;
      return {
        key,
        name,
        average,
        missingSites,
        coverage: results.length - missingSites.length,
        sites: results.length,
        ambiguous: values.some((v) => v.response?.ambiguous),
      };
    })
    .sort(
      (a, b) =>
        (b.average ?? -Infinity) - (a.average ?? -Infinity) ||
        a.name.localeCompare(b.name, "es"),
    );
  return ranked.map((r) => ({
    ...r,
    position:
      r.average === null
        ? null
        : ranked.findIndex(
            (other) =>
              other.average !== null &&
              Math.abs(other.average - r.average!) < 1e-10,
          ) + 1,
  }));
}
export function questionLeaders(q: Question) {
  const maximum = q.data.length ? Math.max(...q.data.map((d) => d.count)) : 0;
  return q.data.filter((d) => maximum > 0 && d.count === maximum);
}
