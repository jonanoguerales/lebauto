import type { CatalogCarRow } from "./api/car-catalog.api-model";
import type { CatalogCar } from "./car-catalog.vm";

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
