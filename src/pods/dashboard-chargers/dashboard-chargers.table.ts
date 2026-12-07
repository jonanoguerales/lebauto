import { sortByField } from "@/common/helpers/sort";
import type { Charger, ChargerCategory, ChargerSort } from "./dashboard-chargers.vm";

export const CHARGER_CATEGORY_LABELS: Record<ChargerCategory, string> = {
  home: "Doméstico",
  community: "Comunitario",
  business: "Empresarial",
};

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
  return sortByField(filtered, sort);
}
