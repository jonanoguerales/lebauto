/** Unidad en la que se homologa y se guarda `cars.consumption_combined` según el combustible (AC-9): ficha y dashboard. */
export function getConsumptionUnit(fuel: string | undefined): string {
  if (fuel === "Eléctrico") return "kWh/100 km";
  if (fuel === "Gas natural (GNC)") return "kg/100 km";
  return "l/100 km";
}
