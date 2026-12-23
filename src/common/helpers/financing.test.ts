import { describe, expect, it } from "vitest";
import {
  calculateMonthlyPayment,
  CARD_FINANCING_MONTHS,
  FINANCING_TAE,
  FINANCING_TERMS,
  formatMonthlyPayment,
  formatTae,
  getFinancedAmount,
} from "./financing";

// T-22g1 · AC-9 (specs/001-lebauto.md): una sola TAE orientativa y la misma cuota en la tarjeta, el simulador y la BD.
describe("AC-9 · condiciones de financiación", () => {
  it("TAE del 9,5 % para 72, 84, 96 y 120 meses; la tarjeta usa el plazo más largo", () => {
    expect(FINANCING_TAE).toBe(0.095);
    expect(FINANCING_TERMS).toEqual([72, 84, 96, 120]);
    expect(CARD_FINANCING_MONTHS).toBe(120);
  });

  it("la TAE se escribe en formato español (con espacio de no separación)", () => {
    expect(formatTae(FINANCING_TAE)).toBe("9,5\u00a0%");
  });
});

describe("AC-9 · calculateMonthlyPayment", () => {
  // Referencia externa: tabla pública de un concesionario español (9.900 € ≈ 126-127 €, 14.500 € ≈ 185-186 €).
  it.each([
    [9900, 126],
    [14500, 185],
  ])("%i € a 120 meses dan %i € al mes", (principal, expected) => {
    expect(calculateMonthlyPayment(principal, 120)).toBe(expected);
  });

  it.each([...FINANCING_TERMS])("a %i meses, las cuotas descontadas a la TAE devuelven el importe financiado", (months) => {
    const payment = calculateMonthlyPayment(20_000_000, months);
    let presentValue = 0;
    // Definición de TAE: cada pago se descuenta por (1 + TAE) elevado a los años transcurridos.
    for (let month = 1; month <= months; month++) presentValue += payment / Math.pow(1.095, month / 12);
    expect(presentValue / 20_000_000).toBeCloseTo(1, 5);
  });

  it("sin importe que financiar la cuota es 0 y se muestra «---»", () => {
    expect(calculateMonthlyPayment(0, 120)).toBe(0);
    expect(formatMonthlyPayment(0, 120)).toBe("---\u00a0€");
  });

  it("la cuota se muestra en euros enteros con separador de miles", () => {
    expect(formatMonthlyPayment(222900, 120)).toBe("2837\u00a0€");
    expect(formatMonthlyPayment(1_000_000, 120)).toBe("12.727\u00a0€");
  });
});

describe("AC-9 · getFinancedAmount", () => {
  it("usa el precio financiado y, si falta, el precio al contado", () => {
    expect(getFinancedAmount({ price: 31900, financePrice: 30900 })).toBe(30900);
    expect(getFinancedAmount({ price: 31900 })).toBe(31900);
  });
});
