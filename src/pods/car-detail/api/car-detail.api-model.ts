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
  "body_type",
  "environmental_tag",
  "location",
  "electric_range",
  "battery_capacity",
  "price",
  "finance_price",
  "monthly_price",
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
 * Fila de la ficha con sus imágenes (`car_images(image_url)`) y sus características (`features(name)`, la
 * relación muchos a muchos a través de `car_features`) embebidas y ya ordenadas por la consulta.
 */
export type CarDetailRow = Pick<CarRow, (typeof CAR_DETAIL_COLUMNS)[number]> & {
  car_images: { image_url: string }[];
  features: { name: string }[];
};
