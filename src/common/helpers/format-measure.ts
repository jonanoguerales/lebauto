/** Medida con su unidad en formato español: «7,4 kW», «97,5%» (el porcentaje, sin espacio, como en el resto de la web). */
export function formatMeasure(value: number, unit: string): string {
  const number = new Intl.NumberFormat("es-ES").format(value);
  return unit === "%" ? `${number}%` : `${number} ${unit}`;
}
