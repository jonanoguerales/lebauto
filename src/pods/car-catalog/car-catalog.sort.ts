import type { CatalogCar } from "./car-catalog.vm";

/** Orden del listado (AC-5). «recent» (o cualquier otro valor) conserva el orden en que llegan los coches. */
export function sortCars(cars: CatalogCar[], sortOrder: string): CatalogCar[] {
  const sorted = [...cars];
  switch (sortOrder) {
    case "price-asc":
      return sorted.sort((a, b) => a.price - b.price);
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price);
    case "km-asc":
      return sorted.sort((a, b) => a.mileage - b.mileage);
    default:
      return sorted;
  }
}
