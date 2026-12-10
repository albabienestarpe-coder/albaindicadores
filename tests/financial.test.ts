import { describe, it, expect } from "vitest";
import {
  defaults,
  simulate,
  npv,
  irr,
  validate,
} from "../src/utils/financial/engine";
import { runRisk } from "../src/utils/prediction/risk";
describe("motor financiero", () => {
  it("reconcilia ingresos, utilidad y caja usando un ejemplo independiente", () => {
    const p = {
      ...defaults,
      passers: 100,
      visitors: 100,
      conversion: 10,
      price: 20,
      days: 30,
      chairs: 4,
      chairCost: 1000,
      infrastructure: 0,
      installation: 0,
      transport: 0,
      permits: 0,
      launch: 0,
      deposit: 0,
      workingCapital: 0,
      otherSetup: 0,
      rent: 1000,
      staff: 0,
      electricity: 0,
      maintenance: 0,
      cleaningCost: 0,
      marketing: 0,
      otherCosts: 0,
      variable: 2,
      commission: 0,
      tax: 20,
      depreciation: 100,
      growth: 0,
      months: 3,
    };
    const r = simulate(p),
      m = r.months[0];
    expect(m.sessions).toBe(300);
    expect(m.revenue).toBe(6000);
    expect(m.variable).toBe(600);
    expect(m.taxes).toBe(860);
    expect(m.net).toBe(3440);
    expect(m.cash).toBe(3540);
    expect(m.cumulative).toBe(-460);
    expect(r.investment).toBe(4000);
    expect(r.payback).toBeCloseTo(4000 / 3540);
    expect(r.breakEven).toBe(62);
  });
  it("limita ventas por capacidad con limpieza y disponibilidad", () => {
    const r = simulate({
      ...defaults,
      passers: 100000,
      visitors: 100000,
      conversion: 100,
      chairs: 2,
      hours: 1,
      duration: 20,
      cleaning: 10,
      availability: 50,
      days: 30,
    });
    expect(r.dailyCapacity).toBe(2);
    expect(r.months[0].sessions).toBe(60);
    expect(r.months[0].occupancy).toBe(100);
  });
  it("no cambia la demanda por precio sin elasticidad explícita", () => {
    const a = simulate(defaults);
    const b = simulate({ ...defaults, price: 30 }, 1, defaults.price);
    expect(a.months[0].sessions).toBe(b.months[0].sessions);
    const c = simulate(
      { ...defaults, price: 30, elasticity: -1 },
      1,
      defaults.price,
    );
    expect(c.months[0].sessions).toBeLessThan(b.months[0].sessions);
  });
  it("no cobra impuesto sobre pérdidas y no declara recuperación", () => {
    const r = simulate({ ...defaults, conversion: 0 });
    expect(r.months[0].taxes).toBe(0);
    expect(r.payback).toBeNull();
    expect(r.irrAnnual).toBeNull();
  });
  it("separa depreciación, intereses y amortización", () => {
    const r = simulate({
      ...defaults,
      loan: 10000,
      loanMonths: 12,
      interest: 0,
    });
    const m = r.months[0];
    expect(m.principal).toBeCloseTo(10000 / 12);
    expect(m.interest).toBe(0);
    expect(m.cash).toBeCloseTo(m.net + defaults.depreciation - m.principal);
    expect(r.equity).toBe(r.investment - 10000);
  });
  it("descuenta flujos y resuelve TIR de flujos convencionales", () => {
    expect(npv(0.1, [-100, 110])).toBeCloseTo(0);
    expect(irr([-100, 110])).toBeCloseTo(0.1);
    expect(irr([-100, -10, 200])).toBeNull();
  });
  it("rechaza parámetros imposibles y valores faltantes", () => {
    expect(
      validate({ ...defaults, conversion: 101, chairs: 1.5, passers: 5000 }),
    ).toHaveLength(3);
    expect(() => simulate({ ...defaults, price: NaN })).toThrow();
    expect(() => simulate({ ...defaults, loan: 1000000 })).toThrow();
  });
  it("maneja días cero y margen de contribución negativo", () => {
    const r = simulate({ ...defaults, days: 0, variable: 100 });
    expect(r.months[0].sessions).toBe(0);
    expect(r.months[0].occupancy).toBe(0);
    expect(r.breakEven).toBeNull();
  });
});
describe("simulación de riesgo", () => {
  it("requiere una distribución válida", () => {
    expect(() =>
      runRisk(defaults, {
        minimumConversion: 5,
        mostLikelyConversion: 3,
        maximumConversion: 1,
        trials: 100,
        target: 1000,
      }),
    ).toThrow();
  });
  it("produce percentiles ordenados bajo una distribución explícita", () => {
    let seed = 42;
    const random = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 2 ** 32;
    };
    const r = runRisk(
      defaults,
      {
        minimumConversion: 1,
        mostLikelyConversion: 3,
        maximumConversion: 5,
        trials: 500,
        target: 10000,
      },
      random,
    );
    expect(r.p10).toBeLessThanOrEqual(r.p50);
    expect(r.p50).toBeLessThanOrEqual(r.p90);
    expect(r.profit + r.loss).toBeCloseTo(100);
    expect(r.recovery).toBeGreaterThanOrEqual(0);
    expect(r.recovery).toBeLessThanOrEqual(100);
  });
});
