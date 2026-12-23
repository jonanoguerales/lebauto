export const ENVIRONMENTAL_TAGS = ["CERO", "ECO", "C", "B"] as const;
export type EnvironmentalTag = (typeof ENVIRONMENTAL_TAGS)[number];

/**
 * Distintivo ambiental de la DGT a partir del texto guardado: en el dashboard es un campo libre, así que se admiten
 * espacios, minúsculas y «0». Vacío o desconocido → `undefined` (no hay dibujo que mostrar).
 */
export function parseEnvironmentalTag(value: string | null | undefined): EnvironmentalTag | undefined {
  const tag = value?.trim().toUpperCase();
  return tag === "0" ? "CERO" : ENVIRONMENTAL_TAGS.find((known) => known === tag);
}
