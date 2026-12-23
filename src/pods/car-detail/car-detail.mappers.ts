import type { CarDetailRow } from "./api/car-detail.api-model";
import type { CarDetail } from "./car-detail.vm";

// api-model (snake_case, columnas nullable a `null`, relaciones embebidas) → ViewModel de la ficha (camelCase,
// `undefined`). Imágenes y equipamiento conservan el orden en que llegan de la consulta.
export function mapCarDetailRowToVm(row: CarDetailRow): CarDetail {
  return {
    slug: row.slug ?? undefined,
    brand: row.brand,
    model: row.model,
    variant: row.variant ?? undefined,
    condition: row.condition,
    description: row.description?.trim() || undefined,
    images: row.car_images.map((image) => image.image_url),
    features: row.features.map((feature) => feature.name),
    year: row.year,
    mileage: row.mileage,
    fuel: row.fuel,
    // El dashboard guarda 0 cuando la potencia se deja sin rellenar: es un dato desconocido, no 0 CV.
    power: row.power || undefined,
    transmission: row.transmission,
    color: row.color,
    doors: row.doors,
    environmentalTag: row.environmental_tag,
    location: row.location ?? undefined,
    lengthMm: row.length_mm ?? undefined,
    widthMm: row.width_mm ?? undefined,
    heightMm: row.height_mm ?? undefined,
    weightKg: row.weight_kg ?? undefined,
    trunkLiters: row.trunk_liters ?? undefined,
    fuelTankLiters: row.fuel_tank_liters ?? undefined,
    topSpeedKmh: row.top_speed_kmh ?? undefined,
    acceleration0To100: row.acceleration_0_100 ?? undefined,
    consumptionCombined: row.consumption_combined ?? undefined,
    co2GKm: row.co2_g_km ?? undefined,
    consumptionCycle: row.consumption_cycle ?? undefined,
    price: row.price,
    financePrice: row.finance_price ?? undefined,
    ivaDeductible: row.iva_deductible,
    dealershipName: row.dealership_name ?? undefined,
    dealershipAddress: row.dealership_address ?? undefined,
    dealershipPhone: row.dealership_phone ?? undefined,
    dealershipHoursWeekdays: row.dealership_hours_weekdays ?? undefined,
    dealershipHoursSaturday: row.dealership_hours_saturday ?? undefined,
    dealershipHoursSundayStatus: row.dealership_hours_sunday_status ?? undefined,
    latitude: row.latitude ?? undefined,
    longitude: row.longitude ?? undefined,
  };
}
