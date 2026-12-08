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

export type ChargerChange =
  | { type: "create"; charger: Charger }
  | { type: "update"; charger: Charger }
  | { type: "delete"; id: string };

// Aplica un alta, edición o baja a la lista. La usan el estado optimista y el estado confirmado de la isla.
export function applyChargerChange(chargers: Charger[], change: ChargerChange): Charger[] {
  switch (change.type) {
    case "create":
      return [...chargers, change.charger];
    case "update":
      return chargers.map((c) => (c.id === change.charger.id ? change.charger : c));
    case "delete":
      return chargers.filter((c) => c.id !== change.id);
  }
}
