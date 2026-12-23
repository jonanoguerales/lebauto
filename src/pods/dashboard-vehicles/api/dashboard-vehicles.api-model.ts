import type { CarRow } from "@/lib/definitions";

/** Columnas de `cars` que usan la tabla y el formulario de edición (D-17: sin las del concesionario). */
export const DASHBOARD_CAR_COLUMNS = [
  "id",
  "brand",
  "model",
  "variant",
  "condition",
  "price",
  "location",
  "year",
  "mileage",
  "body_type",
  "fuel",
  "transmission",
  "environmental_tag",
  "drivetrain",
  "power",
  "engine_displacement",
  "color",
  "doors",
  "seats",
  "electric_range",
  "battery_capacity",
  "charging_time",
  "fast_charge",
  "charging_port",
  "iva_deductible",
  "monthly_price",
  "finance_price",
  "description",
  "length_mm",
  "width_mm",
  "height_mm",
  "weight_kg",
  "trunk_liters",
  "fuel_tank_liters",
  "top_speed_kmh",
  "acceleration_0_100",
  "consumption_combined",
  "co2_g_km",
  "consumption_cycle",
  "slug",
] as const;

/**
 * Coche con sus imágenes (`car_images(image_url)`, en el orden en que se subieron) y los ids de sus
 * características (`car_features(feature_id)`: el formulario y el gestor de características trabajan con ids).
 */
export type DashboardCarRow = Pick<CarRow, (typeof DASHBOARD_CAR_COLUMNS)[number]> & {
  car_images: { image_url: string }[];
  car_features: { feature_id: string }[];
};

/** Select de un coche con sus relaciones: lo comparten la carga del dashboard y lo que devuelven las acciones. */
export const DASHBOARD_CAR_SELECT = `${DASHBOARD_CAR_COLUMNS.join(", ")}, car_images(image_url), car_features(feature_id)`;
