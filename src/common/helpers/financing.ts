import { formatEuros } from "./format-price";

// Financiación orientativa de los coches (spec 001, AC-9): único sitio con la TAE, los plazos y el cálculo de la cuota.
export const FINANCING_TAE = 0.095;
export const FINANCING_TERMS = [72, 84, 96, 120] as const;
export type FinancingTerm = (typeof FINANCING_TERMS)[number];

/** Plazo de la cuota «desde» de la ficha, de partida en el simulador y de `cars.monthly_price` en el seed. */
export const CARD_FINANCING_MONTHS: FinancingTerm = 120;

/** Importe que se financia: el precio con financiación o, si el coche no lo tiene, el precio al contado. */
export function getFinancedAmount({ price, financePrice }: { price: number; financePrice?: number }): number {
  return financePrice || price;
}

/**
 * Cuota mensual en euros enteros de un préstamo de cuota constante (sistema francés), sin entrada ni comisiones.
 * La TAE es un tipo efectivo anual, así que el tipo mensual es (1 + TAE)^(1/12) − 1, no TAE / 12.
 */
export function calculateMonthlyPayment(principal: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const monthlyRate = Math.pow(1 + FINANCING_TAE, 1 / 12) - 1;
  return Math.round((principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months)));
}

/** Cuota lista para mostrar: «393 €», o «--- €» si no hay importe que financiar. */
export function formatMonthlyPayment(principal: number, months: number): string {
  const payment = calculateMonthlyPayment(principal, months);
  return payment > 0 ? formatEuros(payment) : "---\u00a0€";
}

/** Nota del asterisco de la cuota, igual en los listados, la tarjeta de precio y el simulador. */
export function financingNote(months: number): string {
  return `*Sin entrada · ${months} meses · TAE ${formatTae(FINANCING_TAE)}. Cuota orientativa: no es una oferta vinculante.`;
}

/** «9,5 %» con espacio de no separación, para que el símbolo no salte de línea. */
export function formatTae(tae: number): string {
  return new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 2 }).format(tae);
}
