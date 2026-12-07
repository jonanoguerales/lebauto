import { sortByField } from "@/common/helpers/sort";
import type { Feature, FeatureSort } from "./dashboard-features.vm";

// Filtra por nombre (sin distinguir mayúsculas) y ordena por el campo elegido. Sin campo, conserva el orden.
export function filterAndSortFeatures(
  features: Feature[],
  searchTerm: string,
  sort: FeatureSort,
): Feature[] {
  const term = searchTerm.toLowerCase();
  const filtered = features.filter((feature) => feature.name.toLowerCase().includes(term));
  return sortByField(filtered, sort);
}

// Nombre listo para guardar: recortado, o `null` si queda vacío (no se crea la característica).
export function normalizeFeatureName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed;
}
