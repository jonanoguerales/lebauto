import { CARD_FINANCING_MONTHS, financingNote } from "@/common/helpers/financing";

/** Nota del asterisco de «€/mes*»: una por listado de tarjetas, y solo si alguna enseña cuota. */
export function FinancingNote({ cars }: { cars: { monthlyPrice?: number }[] }) {
  if (!cars.some((car) => car.monthlyPrice)) return null;
  return <p className="mt-4 text-sm text-muted-foreground">{financingNote(CARD_FINANCING_MONTHS)}</p>;
}
