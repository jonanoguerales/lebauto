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

export type FeatureChange =
  | { type: "create"; feature: Feature }
  | { type: "update"; id: string; name: string }
  | { type: "delete"; id: string };

// Aplica un alta, edición o baja a la lista. La usan el estado optimista y el estado confirmado de la isla.
export function applyFeatureChange(features: Feature[], change: FeatureChange): Feature[] {
  switch (change.type) {
    case "create":
      return [...features, change.feature];
    case "update":
      return features.map((f) => (f.id === change.id ? { ...f, name: change.name } : f));
    case "delete":
      return features.filter((f) => f.id !== change.id);
  }
}
