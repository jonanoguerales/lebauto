import type { ChargerListRow } from "./api/charger-list.api-model";
import type { ChargerListItem } from "./charger-list.vm";

// api-model (snake_case, columnas nullable a `null`) → ViewModel del listado (camelCase, `undefined`).
export function mapChargerRowToListItem(row: ChargerListRow): ChargerListItem {
  return {
    id: row.id,
    slug: row.slug ?? undefined,
    name: row.name,
    brand: row.brand ?? undefined,
    powerKw: row.power_kw,
    connectorType: row.connector_type,
    priceEur: row.price_eur,
    installationCostEur: row.installation_cost_eur ?? undefined,
    features: row.features ?? [],
    description: row.description ?? undefined,
    imageUrl: row.image_url ?? undefined,
    category: row.category,
  };
}

export function mapChargerRowsToListItems(rows: ChargerListRow[]): ChargerListItem[] {
  return rows.map(mapChargerRowToListItem);
}
