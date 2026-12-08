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

/** Página del catálogo: sus filas y el total de coches que cumplen los filtros (no solo los de la página). */
export interface CatalogPageRows {
  rows: CatalogCarRow[];
  total: number;
}

/** Columnas de las que salen las opciones de los filtros (marca y modelo, color, estado y ubicación). */
export const CATALOG_FACET_COLUMNS = ["brand", "model", "color", "condition", "location"] as const;

export type CatalogFacetRow = Pick<CarRow, (typeof CATALOG_FACET_COLUMNS)[number]>;
