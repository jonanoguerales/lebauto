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

export { normalizeFeatureName } from "@/core/features/feature-name";

/** Intervalo de doble clic habitual (el predeterminado de Windows). */
const DOUBLE_CLICK_MS = 500;

/**
 * Los botones de una fila se sustituyen en el mismo sitio al abrir o cerrar la edición (`swappedAt`), y el segundo clic
 * de un doble clic caería en el nuevo («Guardar», «Eliminar»…). Los clics de teclado llegan con `detail` 0 y valen siempre.
 */
export function isAccidentalClick({ detail, timeStamp }: { detail: number; timeStamp: number }, swappedAt: number): boolean {
  return detail > 1 || (detail === 1 && timeStamp - swappedAt < DOUBLE_CLICK_MS);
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
