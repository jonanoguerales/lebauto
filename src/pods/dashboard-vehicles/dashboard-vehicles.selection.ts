import type { Feature } from "./dashboard-vehicles.vm";

// Selección de imágenes y características en los diálogos de gestión de un vehículo.

// Añade el valor si no estaba y lo quita si estaba, sin mutar la selección anterior.
export function toggleInSet<T>(selected: ReadonlySet<T>, value: T): Set<T> {
  const next = new Set(selected);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function toggleInList<T>(selected: readonly T[], value: T): T[] {
  return selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value];
}

// Imágenes que quedan tras borrar las seleccionadas (conserva el orden: la primera es la principal).
export function withoutSelected(images: readonly string[], selected: ReadonlySet<string>): string[] {
  return images.filter((image) => !selected.has(image));
}

// Porcentaje entero de ficheros procesados en una subida.
export function uploadPercent(processed: number, total: number): number {
  return total > 0 ? Math.round((processed / total) * 100) : 0;
}

export function filterFeaturesByName(features: Feature[], searchTerm: string): Feature[] {
  const term = searchTerm.toLowerCase();
  return features.filter((feature) => feature.name.toLowerCase().includes(term));
}
