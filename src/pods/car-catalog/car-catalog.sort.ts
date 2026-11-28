import type { CatalogCar } from "./car-catalog.vm";

/** Órdenes del listado (AC-5). «recent» es el de por defecto y no se escribe en la URL. */
export const CATALOG_SORTS = ["recent", "price-asc", "price-desc", "km-asc"] as const;
export type CatalogSort = (typeof CATALOG_SORTS)[number];
export const DEFAULT_SORT: CatalogSort = "recent";

/** Valor de `?sort=`: cualquier valor desconocido (o ausente) es el orden por defecto. */
export function parseSort(value: string | null | undefined): CatalogSort {
  return (CATALOG_SORTS as readonly string[]).includes(value ?? "") ? (value as CatalogSort) : DEFAULT_SORT;
}

/** «recent» conserva el orden en que llegan los coches. Nunca muta la lista recibida. */
export function sortCars(cars: CatalogCar[], sortOrder: CatalogSort): CatalogCar[] {
  switch (sortOrder) {
    case "price-asc":
      return cars.toSorted((a, b) => a.price - b.price);
    case "price-desc":
      return cars.toSorted((a, b) => b.price - a.price);
    case "km-asc":
      return cars.toSorted((a, b) => a.mileage - b.mileage);
    default:
      return [...cars];
  }
}
