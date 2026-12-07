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
    description: row.description ?? undefined,
    images: row.car_images.map((image) => image.image_url),
    features: row.features.map((feature) => feature.name),
    year: row.year,
    mileage: row.mileage,
    fuel: row.fuel,
    power: row.power ?? undefined,
    transmission: row.transmission,
    color: row.color,
    doors: row.doors,
    bodyType: row.body_type,
    environmentalTag: row.environmental_tag,
    location: row.location ?? undefined,
    electricRange: row.electric_range ?? undefined,
    batteryCapacity: row.battery_capacity ?? undefined,
    price: row.price,
    financePrice: row.finance_price ?? undefined,
    monthlyPrice: row.monthly_price ?? undefined,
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
