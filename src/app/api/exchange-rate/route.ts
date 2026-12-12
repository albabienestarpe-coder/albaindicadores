import {
  limaDate,
  parsePeruExchange,
  type PeruExchangeRate,
} from "@/services/exchangeRate";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
let cached: PeruExchangeRate | null = null;
export async function GET(request: Request) {
  const now = new Date(),
    today = limaDate(now),
    refresh = new URL(request.url).searchParams.get("refresh") === "1";
  if (
    !refresh &&
    cached?.requestedDate === today &&
    now.getTime() - Date.parse(cached.checkedAt) < 3600000
  )
    return Response.json(cached, { headers: { "Cache-Control": "no-store" } });
  const start = new Date(`${today}T12:00:00Z`);
  start.setUTCDate(start.getUTCDate() - 45);
  const url = `https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04640PD/json/${start.toISOString().slice(0, 10)}/${today}/esp`;
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new Error("No se pudo consultar el BCRP.");
    cached = parsePeruExchange(await response.text(), today, now.toISOString());
    return Response.json(cached, { headers: { "Cache-Control": "no-store" } });
  } catch {
    if (cached)
      return Response.json(
        { ...cached, stale: true },
        { headers: { "Cache-Control": "no-store" } },
      );
    return Response.json(
      {
        error:
          "No se pudo consultar el tipo de cambio. Puedes ingresar la inversión directamente en soles.",
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
