import { simulate, type Inputs } from "../financial/engine";
export type RiskAssumptions = {
  minimumConversion: number;
  mostLikelyConversion: number;
  maximumConversion: number;
  trials: number;
  target: number;
};
export function runRisk(
  p: Inputs,
  a: RiskAssumptions,
  random = Math.random,
  referencePrice = p.price,
) {
  const {
    minimumConversion: min,
    mostLikelyConversion: mode,
    maximumConversion: max,
    trials,
  } = a;
  if (
    !(0 <= min && min < max && min <= mode && mode <= max && max <= 100) ||
    !Number.isInteger(trials) ||
    trials < 100 ||
    trials > 10000 ||
    !Number.isFinite(a.target)
  )
    throw new Error(
      "Define una distribución triangular válida y entre 100 y 10 000 iteraciones.",
    );
  const profits: number[] = [];
  let recovered = 0;
  for (let i = 0; i < trials; i++) {
    const u = random();
    const conversion =
      u < (mode - min) / (max - min)
        ? min + Math.sqrt(u * (max - min) * (mode - min))
        : max - Math.sqrt((1 - u) * (max - min) * (max - mode));
    const result = simulate({ ...p, conversion }, 1, referencePrice);
    profits.push(result.months.at(-1)!.accumulatedProfit);
    if (result.months.at(-1)!.cumulative >= 0) recovered++;
  }
  profits.sort((x, y) => x - y);
  return {
    profit: (profits.filter((v) => v > 0).length / trials) * 100,
    recovery: (recovered / trials) * 100,
    target: (profits.filter((v) => v >= a.target).length / trials) * 100,
    loss: (profits.filter((v) => v < 0).length / trials) * 100,
    p10: profits[Math.floor(trials * 0.1)],
    p50: profits[Math.floor(trials * 0.5)],
    p90: profits[Math.floor(trials * 0.9)],
    profits,
  };
}
