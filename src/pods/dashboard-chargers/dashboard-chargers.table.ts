import type { Charger, ChargerCategory, ChargerSort } from "./dashboard-chargers.vm";

export const CHARGER_CATEGORY_LABELS: Record<ChargerCategory, string> = {
  home: "Doméstico",
  community: "Comunitario",
  business: "Empresarial",
};

// Sin opciones equivale a `localeCompare`, así que el orden es el mismo que antes del refactor.
const collator = new Intl.Collator();

// Busca (sin distinguir mayúsculas) en nombre, marca, categoría y conector, y ordena por el campo elegido:
// texto con el collator y números de menor a mayor. Sin campo, o con valores de distinto tipo, conserva el orden.
export function filterAndSortChargers(
  chargers: Charger[],
  searchTerm: string,
  sort: ChargerSort,
): Charger[] {
  const term = searchTerm.toLowerCase();
  const filtered = chargers.filter(
    (charger) =>
      charger.name.toLowerCase().includes(term) ||
      (charger.brand?.toLowerCase().includes(term) ?? false) ||
      charger.category.toLowerCase().includes(term) ||
      charger.connector_type.toLowerCase().includes(term),
  );
  const { field, direction } = sort;
  if (!field) return filtered;

  const factor = direction === "asc" ? 1 : -1;
  return filtered.sort((a, b) => {
    const aValue = a[field];
    const bValue = b[field];
    if (typeof aValue === "string" && typeof bValue === "string") return factor * collator.compare(aValue, bValue);
    if (typeof aValue === "number" && typeof bValue === "number") return factor * (aValue - bValue);
    return 0;
  });
}

// Pulsar el mismo encabezado alterna el sentido; uno nuevo empieza en ascendente.
export function nextSort(current: ChargerSort, field: ChargerSort["field"]): ChargerSort {
  if (current.field === field) {
    return { field, direction: current.direction === "asc" ? "desc" : "asc" };
  }
  return { field, direction: "asc" };
}
