import type { HomeChargerRow, HomeElectricVehicleRow } from "./api/home.api-model";
import type { HomeCharger, HomeElectricVehicle } from "./home.vm";

/** La portada enseña como mucho 8 cargadores, en el orden en que llegan (el antiguo `slice(0, 8)`). */
export const HOME_CHARGERS_LIMIT = 8;

// api-model (snake_case, columnas nullable a `null`, imágenes embebidas en el orden de la consulta) → ViewModel
// de la tarjeta (camelCase, `undefined`).
export function mapElectricVehicleRowToVm(row: HomeElectricVehicleRow): HomeElectricVehicle {
  return {
    id: row.id,
    slug: row.slug ?? undefined,
    brand: row.brand,
    model: row.model,
    variant: row.variant ?? undefined,
    condition: row.condition,
    price: row.price,
    monthlyPrice: row.monthly_price ?? undefined,
    ivaDeductible: row.iva_deductible,
    images: row.car_images.map((image) => image.image_url),
    year: row.year,
    mileage: row.mileage,
    power: row.power ?? undefined,
    fuel: row.fuel,
    environmentalTag: row.environmental_tag,
  };
}

export const mapElectricVehicleRowsToVm = (rows: HomeElectricVehicleRow[]): HomeElectricVehicle[] =>
  rows.map(mapElectricVehicleRowToVm);

export function mapChargerRowToVm(row: HomeChargerRow): HomeCharger {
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

export const mapChargerRowsToVm = (rows: HomeChargerRow[]): HomeCharger[] =>
  rows.slice(0, HOME_CHARGERS_LIMIT).map(mapChargerRowToVm);
