import type { CarRow } from "@/lib/definitions";

/** Columnas de `cars` que lee la ficha (las que usa el mapper; D-17: solo las necesarias). */
export const CAR_DETAIL_COLUMNS = [
  "slug",
  "brand",
  "model",
  "variant",
  "condition",
  "description",
  "year",
  "mileage",
  "fuel",
  "power",
  "transmission",
  "color",
  "doors",
  "environmental_tag",
  "location",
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
  "price",
  "finance_price",
  "iva_deductible",
  "dealership_name",
  "dealership_address",
  "dealership_phone",
  "dealership_hours_weekdays",
  "dealership_hours_saturday",
  "dealership_hours_sunday_status",
  "latitude",
  "longitude",
] as const;

/**
 * Orden del equipamiento embebido (AC-9): agrupado por tipo con `features.position` (migración 0005) y, si dos
 * comparten posición (altas concurrentes desde el dashboard), por nombre.
 */
export const CAR_DETAIL_FEATURES_ORDER = ["position", "name"] as const;

/**
 * Fila de la ficha con sus imágenes (`car_images(image_url)`) y sus características (`features(name)`, la
 * relación muchos a muchos a través de `car_features`) embebidas y ya ordenadas por la consulta (el
 * equipamiento según `CAR_DETAIL_FEATURES_ORDER`).
 */
export type CarDetailRow = Pick<CarRow, (typeof CAR_DETAIL_COLUMNS)[number]> & {
  car_images: { image_url: string }[];
  features: { name: string }[];
};
