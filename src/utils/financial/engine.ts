export type Inputs = {
  visitors: number;
  passers: number;
  conversion: number;
  growth: number;
  price: number;
  duration: number;
  chairs: number;
  cleaning: number;
  hours: number;
  days: number;
  availability: number;
  chairCost: number;
  infrastructure: number;
  installation: number;
  transport: number;
  permits: number;
  launch: number;
  deposit: number;
  workingCapital: number;
  otherSetup: number;
  rent: number;
  staff: number;
  electricity: number;
  maintenance: number;
  cleaningCost: number;
  marketing: number;
  otherCosts: number;
  variable: number;
  commission: number;
  tax: number;
  depreciation: number;
  loan: number;
  interest: number;
  loanMonths: number;
  discount: number;
  months: number;
  elasticity: number;
};
export const defaults: Inputs = {
  visitors: 4000,
  passers: 700,
  conversion: 3,
  growth: 1,
  price: 15,
  duration: 15,
  chairs: 4,
  cleaning: 3,
  hours: 10,
  days: 30,
  availability: 95,
  chairCost: 8500,
  infrastructure: 12000,
  installation: 1500,
  transport: 1000,
  permits: 600,
  launch: 1500,
  deposit: 5000,
  workingCapital: 6000,
  otherSetup: 0,
  rent: 4200,
  staff: 3000,
  electricity: 280,
  maintenance: 300,
  cleaningCost: 200,
  marketing: 400,
  otherCosts: 150,
  variable: 1.2,
  commission: 3,
  tax: 29.5,
  depreciation: 600,
  loan: 0,
  interest: 12,
  loanMonths: 24,
  discount: 12,
  months: 12,
  elasticity: 0,
};
export type Month = {
  month: number;
  sessions: number;
  revenue: number;
  fixed: number;
  variable: number;
  interest: number;
  principal: number;
  taxes: number;
  net: number;
  cash: number;
  cumulative: number;
  accumulatedProfit: number;
  occupancy: number;
  depreciation: number;
};
export type SimulationOptions = {
  ignoreCapacity?: boolean;
  initialInvestment?: number;
  depreciation?: (month: number) => number;
  dailyCapacity?: number;
  dailyDemand?: (month: number) => number;
  preciseSessions?: boolean;
  costs?: (
    month: number,
    revenue: number,
    loanInterest?: number,
  ) => { expense: number; cashAdjustment?: number; interest?: number };
};
export function validate(p: Inputs): string[] {
  const errors: string[] = [];
  for (const [key, value] of Object.entries(p))
    if (
      !Number.isFinite(value) ||
      (value < 0 && !["growth", "elasticity"].includes(key))
    )
      errors.push(`Valor inválido: ${key}.`);
  for (const key of [
    "conversion",
    "availability",
    "commission",
    "tax",
  ] as const)
    if (p[key] > 100) errors.push(`${key} no puede superar 100 %.`);
  if (p.growth <= -100 || p.growth > 100)
    errors.push(
      "El crecimiento debe ser mayor que −100 % y menor o igual que 100 %.",
    );
  if (p.elasticity > 0 || p.elasticity < -5)
    errors.push("La elasticidad debe estar entre −5 y 0.");
  if (p.passers > p.visitors)
    errors.push(
      "Las personas frente a la isla no pueden superar los visitantes diarios.",
    );
  if (
    p.duration <= 0 ||
    p.price <= 0 ||
    p.chairs < 1 ||
    !Number.isInteger(p.chairs)
  )
    errors.push(
      "El precio y la duración deben ser positivos; los sillones, un entero mayor a cero.",
    );
  if (p.hours > 24 || p.days > 31 || !Number.isInteger(p.days))
    errors.push("Revisa las horas (hasta 24) y los días (enteros hasta 31).");
  if (![1, 2, 3, 6, 12, 24, 36, 60].includes(p.months))
    errors.push("Horizonte no permitido.");
  if (p.loan > 0 && (p.loanMonths < 1 || !Number.isInteger(p.loanMonths)))
    errors.push("El plazo del préstamo debe ser un entero positivo.");
  return errors;
}
export function npv(rate: number, flows: number[]) {
  return flows.reduce((sum, flow, t) => sum + flow / (1 + rate) ** t, 0);
}
export function profitMargin(net: number, revenue: number): number | null {
  return Number.isFinite(net) && Number.isFinite(revenue) && revenue > 0
    ? (net / revenue) * 100
    : null;
}
export function irr(flows: number[]): number | null {
  // Only conventional cash flows have a unique meaningful root here.
  if (
    !(flows[0] < 0) ||
    !flows.slice(1).some((f) => f > 0) ||
    flows.slice(1).some((f) => f < 0)
  )
    return null;
  let low = -0.9999,
    high = 1;
  while (npv(high, flows) > 0 && high < 1e6) high *= 2;
  if (npv(low, flows) * npv(high, flows) > 0) return null;
  for (let i = 0; i < 160; i++) {
    const middle = (low + high) / 2;
    if (npv(middle, flows) > 0) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}
export function simulate(
  p: Inputs,
  demandMultiplier = 1,
  referencePrice = p.price,
  options: SimulationOptions = {},
) {
  const errors = validate(p);
  if (
    options.initialInvestment !== undefined &&
    (!Number.isFinite(options.initialInvestment) ||
      options.initialInvestment < 0)
  )
    errors.push("Inversión inicial total inválida.");
  if (errors.length) throw new Error(errors.join(" "));
  if (
    !Number.isFinite(demandMultiplier) ||
    demandMultiplier < 0 ||
    referencePrice <= 0
  )
    throw new Error("Supuesto de demanda inválido.");
  const investment =
    options.initialInvestment ??
    p.chairs * p.chairCost +
      p.infrastructure +
      p.installation +
      p.transport +
      p.permits +
      p.launch +
      p.deposit +
      p.workingCapital +
      p.otherSetup;
  if (p.loan > investment)
    throw new Error("El préstamo no puede superar la inversión inicial.");
  const equity = investment - p.loan;
  const dailyCapacity =
    options.dailyCapacity ??
    (Math.floor((p.hours * 60) / (p.duration + p.cleaning)) *
      p.chairs *
      p.availability) /
      100;
  const fixed =
    p.rent +
    p.staff +
    p.electricity +
    p.maintenance +
    p.cleaningCost +
    p.marketing +
    p.otherCosts;
  const monthlyRate = p.interest / 1200;
  const payment =
    p.loan === 0
      ? 0
      : monthlyRate === 0
        ? p.loan / p.loanMonths
        : (p.loan * monthlyRate) / (1 - (1 + monthlyRate) ** -p.loanMonths);
  const months: Month[] = [];
  let cumulative = -equity,
    accumulatedProfit = 0,
    balance = p.loan;
  let payback: number | null = equity === 0 ? 0 : null;
  for (let i = 0; i < p.months; i++) {
    const demand = options.dailyDemand
      ? options.dailyDemand(i)
      : ((p.passers * p.conversion) / 100) *
        demandMultiplier *
        (1 + p.growth / 100) ** i *
        (p.price / referencePrice) ** p.elasticity;
    const rawSessions =
      (options.ignoreCapacity ? demand : Math.min(dailyCapacity, demand)) *
      p.days;
    const sessions = options.preciseSessions
      ? rawSessions
      : Math.floor(rawSessions);
    const revenue = sessions * p.price,
      variable = sessions * p.variable + (revenue * p.commission) / 100;
    const interest = balance * monthlyRate,
      principal =
        balance > 0 ? Math.min(balance, Math.max(0, payment - interest)) : 0;
    balance = Math.max(0, balance - principal);
    const adjustment = options.costs?.(i, revenue, interest) ?? {
      expense: 0,
      cashAdjustment: 0,
      interest: 0,
    };
    const totalInterest = interest + (adjustment.interest ?? 0);
    const monthFixed = fixed + adjustment.expense;
    const monthDepreciation = options.depreciation?.(i) ?? p.depreciation;
    const beforeTax =
      revenue - monthFixed - variable - monthDepreciation - totalInterest;
    const taxes = (Math.max(0, beforeTax) * p.tax) / 100;
    const net = beforeTax - taxes,
      cash =
        net + monthDepreciation - principal + (adjustment.cashAdjustment ?? 0);
    const previous = cumulative;
    cumulative += cash;
    accumulatedProfit += net;
    if (payback === null && cumulative >= 0 && cash > 0)
      payback = i + -previous / cash;
    months.push({
      month: i + 1,
      sessions,
      revenue,
      fixed: monthFixed,
      variable,
      interest: totalInterest,
      principal,
      taxes,
      net,
      cash,
      cumulative,
      accumulatedProfit,
      depreciation: monthDepreciation,
      occupancy:
        dailyCapacity * p.days > 0
          ? (sessions / (dailyCapacity * p.days)) * 100
          : 0,
    });
  }
  const contribution = p.price * (1 - p.commission / 100) - p.variable;
  const flows = [-equity, ...months.map((m) => m.cash)];
  const monthlyIrr = irr(flows);
  return {
    investment,
    equity,
    dailyCapacity,
    months,
    fixed: months[0].fixed,
    payback,
    contribution,
    breakEven:
      contribution > 0
        ? Math.ceil(
            (fixed + p.depreciation + months[0].interest) / contribution,
          )
        : null,
    npv: npv((1 + p.discount / 100) ** (1 / 12) - 1, flows),
    irrAnnual: monthlyIrr === null ? null : ((1 + monthlyIrr) ** 12 - 1) * 100,
    roi:
      investment > 0
        ? (months.at(-1)!.accumulatedProfit / investment) * 100
        : null,
  };
}
