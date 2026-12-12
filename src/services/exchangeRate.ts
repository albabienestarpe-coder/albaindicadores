export const exchangeSource =
  "https://estadisticas.bcrp.gob.pe/estadisticas/series/diarias/tipo-de-cambio-nominal";
export type PeruExchangeRate = {
  value: number;
  date: string;
  checkedAt: string;
  requestedDate: string;
  source: string;
  series: "PD04640PD";
  stale?: boolean;
};
export function limaDate(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Lima",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
function jsonPrefix(text: string): unknown {
  const start = text.indexOf("{");
  if (start < 0) throw new Error("Respuesta sin datos de tipo de cambio.");
  let depth = 0,
    quoted = false,
    escaped = false;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (escaped) escaped = false;
      else if (c === "\\") escaped = true;
      else if (c === '"') quoted = false;
      continue;
    }
    if (c === '"') quoted = true;
    else if (c === "{") depth++;
    else if (c === "}" && --depth === 0)
      return JSON.parse(text.slice(start, i + 1));
  }
  throw new Error("Respuesta incompleta del BCRP.");
}
export function parsePeruExchange(
  text: string,
  requestedDate: string,
  checkedAt: string,
): PeruExchangeRate {
  const data = jsonPrefix(text) as {
    config?: { series?: { name?: string }[] };
    periods?: { name?: string; values?: unknown[] }[];
  };
  if (!/SBS.*Venta/i.test(data.config?.series?.[0]?.name ?? ""))
    throw new Error("La respuesta no corresponde al tipo de cambio SBS venta.");
  const months: Record<string, string> = {
    ene: "01",
    feb: "02",
    mar: "03",
    abr: "04",
    may: "05",
    jun: "06",
    jul: "07",
    ago: "08",
    sep: "09",
    set: "09",
    oct: "10",
    nov: "11",
    dic: "12",
  };
  const candidates = (data.periods ?? [])
    .flatMap((p) => {
      const match = p.name?.match(/^(\d{1,2})\.([A-Za-z]+)\.(\d{2}|\d{4})$/),
        raw = p.values?.[0];
      if (
        !match ||
        (typeof raw !== "string" && typeof raw !== "number") ||
        !/^\d+(\.\d+)?$/.test(String(raw))
      )
        return [];
      const month = months[match[2].toLowerCase()],
        year = match[3].length === 2 ? `20${match[3]}` : match[3],
        day = match[1].padStart(2, "0");
      const date = `${year}-${month}-${day}`,
        value = Number(raw);
      const parsed = new Date(`${date}T12:00:00Z`);
      if (
        !month ||
        !Number.isFinite(value) ||
        value <= 0 ||
        date > requestedDate ||
        !Number.isFinite(parsed.getTime()) ||
        parsed.toISOString().slice(0, 10) !== date
      )
        return [];
      return [{ value, date }];
    })
    .sort((a, b) => b.date.localeCompare(a.date));
  if (!candidates.length)
    throw new Error("No hay cotizaciones numéricas recientes disponibles.");
  return {
    ...candidates[0],
    requestedDate,
    checkedAt,
    source: exchangeSource,
    series: "PD04640PD",
  };
}
