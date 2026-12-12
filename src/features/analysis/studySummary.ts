import type { Catalog } from "@/types/data";
import { isPositive, preferred, question, rate } from "./data";

/** The scale anchors are not present in the CSV: this is a numeric grouping. */
export const isHighConceptRating = (name: string) => ["4", "5"].includes(name);
export function studySummary(catalog: Catalog, site: string) {
  const intent = question(catalog, site, "intencion_consumo", "intencion"),
    interest = question(catalog, site, "intencion_consumo", "interes"),
    concept = question(catalog, site, "intencion_consumo", "aceptacion"),
    prices = question(catalog, site, "preferencias_precios", "precio"),
    duration = question(catalog, site, "preferencias_duracion", "duracion"),
    factors = question(catalog, site, "comportamiento_consumidor", "factores");
  return {
    intent,
    interest,
    concept,
    prices,
    duration,
    factors,
    positive: rate(intent, isPositive),
    interestRate: rate(interest, isPositive),
    highConcept: rate(concept, isHighConceptRating),
    price: preferred(prices),
    durationPreference: preferred(duration),
    leaders: [...factors.data]
      .sort((a, b) => b.count - a.count)
      .slice(0, 2)
      .map((d) => d.name)
      .join(" y "),
  };
}
