import type { CarRow } from "@/lib/definitions";

/** Columnas de `cars` que lee el catálogo (las que usa el mapper; D-17: solo las necesarias). */
export const CATALOG_CAR_COLUMNS = [
  "id",
  "slug",
  "brand",
  "model",
  "variant",
  "condition",
  "price",
  "finance_price",
  "monthly_price",
  "iva_deductible",
  "year",
  "mileage",
  "power",
  "engine_displacement",
  "fuel",
  "body_type",
  "transmission",
  "environmental_tag",
  "drivetrain",
  "color",
  "location",
  "doors",
  "seats",
] as const;

/** Fila del catálogo con sus imágenes embebidas (`car_images(image_url)`), ya ordenadas por la consulta. */
export type CatalogCarRow = Pick<CarRow, (typeof CATALOG_CAR_COLUMNS)[number]> & {
  car_images: { image_url: string }[];
};
