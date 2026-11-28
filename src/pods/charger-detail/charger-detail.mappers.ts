import type { ChargerDetailRow } from "./api/charger-detail.api-model";
import type { ChargerDetail } from "./charger-detail.vm";

// api-model (snake_case, columnas nullable a `null`) → ViewModel de la ficha (camelCase, `undefined`).
export function mapChargerDetailRowToVm(row: ChargerDetailRow): ChargerDetail {
  return {
    name: row.name,
    brand: row.brand ?? undefined,
    category: row.category,
    imageUrl: row.image_url ?? undefined,
    description: row.description ?? undefined,
    features: row.features ?? [],
    priceEur: row.price_eur,
    installationCostEur: row.installation_cost_eur ?? undefined,
    powerKw: row.power_kw,
    connectorType: row.connector_type,
    efficiency: row.efficiency ?? undefined,
    dimensions: row.dimensions ?? undefined,
    weightKg: row.weight_kg ?? undefined,
    warrantyYears: row.warranty_years ?? undefined,
    compatibilityNotes: row.compatibility_notes ?? undefined,
  };
}
