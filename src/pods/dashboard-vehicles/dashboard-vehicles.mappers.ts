import type { DashboardCarRow } from "./api/dashboard-vehicles.api-model";
import type { Car } from "./dashboard-vehicles.vm";

// Fila de Supabase (snake_case, columnas opcionales a null) → `Car` del pod, igual que hacía mapCarFromDB en el
// antiguo fetchCars: los null pasan a undefined y las relaciones embebidas a listas de URL y de ids.
export function mapDashboardCarRow(row: DashboardCarRow): Car {
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    variant: row.variant ?? undefined,
    condition: row.condition,
    price: row.price,
    location: row.location ?? undefined,
    year: row.year,
    mileage: row.mileage,
    bodyType: row.body_type,
    fuel: row.fuel,
    transmission: row.transmission,
    environmentalTag: row.environmental_tag,
    drivetrain: row.drivetrain ?? undefined,
    power: row.power ?? undefined,
    engineDisplacement: row.engine_displacement ?? undefined,
    color: row.color,
    doors: row.doors,
    seats: row.seats,
    electricRange: row.electric_range ?? undefined,
    batteryCapacity: row.battery_capacity ?? undefined,
    chargingTime: row.charging_time ?? undefined,
    fastCharge: row.fast_charge,
    chargingPort: row.charging_port ?? undefined,
    ivaDeductible: row.iva_deductible,
    monthlyPrice: row.monthly_price ?? undefined,
    financePrice: row.finance_price ?? undefined,
    description: row.description ?? undefined,
    // `??`, no `||`: un 0 (el CO2 de un eléctrico) es un dato.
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
    slug: row.slug ?? undefined,
    images: row.car_images.map((image) => image.image_url),
    features: row.car_features.map((feature) => feature.feature_id),
  };
}
