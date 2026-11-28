import type { CatalogUrlFilters } from "./car-catalog.vm";

/** `searchParams` ya resueltos de la página del catálogo. */
export type CatalogSearchParams = Record<string, string | string[] | undefined>;

const TEXT_KEYS = [
  "brand",
  "model",
  "fuel",
  "color",
  "location",
  "bodyType",
  "minPrice",
  "maxPrice",
  "minYear",
  "maxYear",
  "minKm",
  "maxKm",
] as const;

const NUMBER_KEYS = ["doorFrom", "doorTo", "seatFrom", "seatTo"] as const;

// Solo cuenta un valor único (string); si el parámetro se repite o falta, el filtro no se aplica.
export function parseCatalogSearchParams(params: CatalogSearchParams): CatalogUrlFilters {
  const filters: CatalogUrlFilters = {};
  for (const key of TEXT_KEYS) {
    const value = params[key];
    if (typeof value === "string") filters[key] = value;
  }
  for (const key of NUMBER_KEYS) {
    const value = params[key];
    if (typeof value === "string") filters[key] = Number(value);
  }
  return filters;
}
