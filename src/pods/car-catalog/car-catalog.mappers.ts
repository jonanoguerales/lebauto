import type { CatalogCarRow, CatalogFacetRow } from "./api/car-catalog.api-model";
import type { CatalogCar, CatalogFacets } from "./car-catalog.vm";
import { getBrandModels, getUniqueColors, getUniqueConditions, getUniqueLocations } from "./car-catalog.filters";

// api-model (snake_case, columnas nullable a `null`, imágenes embebidas) → ViewModel del catálogo (camelCase,
// `undefined`). Las imágenes conservan el orden en que llegan de la consulta.
export function mapCarRowToCatalogCar(row: CatalogCarRow): CatalogCar {
  return {
    id: row.id,
    slug: row.slug ?? undefined,
    brand: row.brand,
    model: row.model,
    variant: row.variant ?? undefined,
    condition: row.condition,
    price: row.price,
    financePrice: row.finance_price ?? undefined,
    monthlyPrice: row.monthly_price ?? undefined,
    ivaDeductible: row.iva_deductible,
    images: row.car_images.map((image) => image.image_url),
    year: row.year,
    mileage: row.mileage,
    power: row.power ?? undefined,
    engineDisplacement: row.engine_displacement ?? undefined,
    fuel: row.fuel,
    bodyType: row.body_type,
    transmission: row.transmission,
    environmentalTag: row.environmental_tag,
    drivetrain: row.drivetrain ?? undefined,
    color: row.color,
    location: row.location ?? undefined,
    doors: row.doors,
    seats: row.seats,
  };
}

export const mapCarRowsToCatalogCars = (rows: CatalogCarRow[]): CatalogCar[] =>
  rows.map(mapCarRowToCatalogCar);

/** Filas de facetas → opciones de los filtros, sin repetir y en el orden en que llegan (los más recientes antes). */
export function mapFacetRowsToCatalogFacets(rows: CatalogFacetRow[]): CatalogFacets {
  const cars = rows.map((row) => ({ ...row, location: row.location ?? undefined }));
  return {
    ...getBrandModels(cars),
    colors: getUniqueColors(cars),
    conditions: getUniqueConditions(cars),
    locations: getUniqueLocations(cars),
  };
}
