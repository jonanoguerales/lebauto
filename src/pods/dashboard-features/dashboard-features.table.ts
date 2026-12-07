import type { Feature, FeatureSort } from "./dashboard-features.vm";

// Sin opciones equivale a `localeCompare`, así que el orden es el mismo que antes del refactor.
const collator = new Intl.Collator();

// Filtra por nombre (sin distinguir mayúsculas) y ordena por el campo elegido. Sin campo, conserva el orden.
export function filterAndSortFeatures(
  features: Feature[],
  searchTerm: string,
  sort: FeatureSort,
): Feature[] {
  const term = searchTerm.toLowerCase();
  const filtered = features.filter((feature) => feature.name.toLowerCase().includes(term));
  const { field, direction } = sort;
  if (!field) return filtered;

  return filtered.sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];
    if (typeof aValue !== "string" || typeof bValue !== "string") return 0;
    return direction === "asc" ? collator.compare(aValue, bValue) : collator.compare(bValue, aValue);
  });
}

// Pulsar el mismo encabezado alterna el sentido; uno nuevo empieza en ascendente.
export function nextSort(current: FeatureSort, field: FeatureSort["field"]): FeatureSort {
  if (current.field === field) {
    return { field, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  return { field, direction: "asc" };
}

// Nombre listo para guardar: recortado, o `null` si queda vacío (no se crea la característica).
export function normalizeFeatureName(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed;
}
