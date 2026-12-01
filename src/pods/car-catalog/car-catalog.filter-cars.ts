import type { ArrayFilterKey, CatalogCar, FiltersData, NumberFilterKey } from "./car-catalog.vm";

// Filtrado del catálogo en el cliente sobre todos los coches (hasta T-14, que lo pasa al servidor). Misma
// semántica que el antiguo `applyFilters` del store: varios valores de un filtro con O y filtros distintos con Y;
// marca y modelo se combinan entre sí con O. Corrige la precedencia de `??` en potencia y cilindrada.

type ListFilter = [Exclude<ArrayFilterKey, "brand" | "model">, (car: CatalogCar) => string | undefined];
type RangeFilter = [NumberFilterKey, "min" | "max", (car: CatalogCar) => number];

// En el orden en que se aplicaban (no cambia el resultado, solo documenta la equivalencia).
const LIST_FILTERS: ListFilter[] = [
  ["bodyType", (car) => car.bodyType],
  ["fuel", (car) => car.fuel],
  ["location", (car) => car.location],
  ["color", (car) => car.color],
  ["transmission", (car) => car.transmission],
  ["environmentalTag", (car) => car.environmentalTag],
  ["drivetrain", (car) => car.drivetrain || ""],
  ["condition", (car) => car.condition],
];

const RANGE_FILTERS: RangeFilter[] = [
  ["minPrice", "min", (car) => car.price],
  ["maxPrice", "max", (car) => car.price],
  ["minYear", "min", (car) => car.year],
  ["maxYear", "max", (car) => car.year],
  ["minKm", "min", (car) => car.mileage],
  ["maxKm", "max", (car) => car.mileage],
  ["doorFrom", "min", (car) => car.doors],
  ["doorTo", "max", (car) => car.doors],
  ["seatFrom", "min", (car) => car.seats],
  ["seatTo", "max", (car) => car.seats],
  // Antes `car.power ?? 0 >= min` era `car.power ?? (0 >= min)`: dejaba pasar todo coche con potencia.
  ["minPower", "min", (car) => car.power ?? 0],
  ["maxPower", "max", (car) => car.power ?? 0],
  ["minEngineDisplacement", "min", (car) => car.engineDisplacement ?? 0],
  ["maxEngineDisplacement", "max", (car) => car.engineDisplacement ?? 0],
];

/** Marca O modelo: primero los de las marcas elegidas y después los de los modelos que faltan (orden de antes). */
function filterByBrandOrModel(cars: CatalogCar[], filters: FiltersData) {
  const brands = new Set(filters.brand ?? []);
  const models = new Set(filters.model ?? []);
  if (brands.size === 0 && models.size === 0) return cars;
  const byBrand = cars.filter((car) => brands.has(car.brand));
  const byModel = cars.filter((car) => models.has(car.model));
  return [...new Set([...byBrand, ...byModel])];
}

export function filterCars(cars: CatalogCar[], filters: FiltersData): CatalogCar[] {
  let result = filterByBrandOrModel(cars, filters);
  for (const [key, get] of LIST_FILTERS) {
    const values = filters[key];
    if (!values || values.length === 0) continue;
    const allowed = new Set(values);
    result = result.filter((car) => {
      const value = get(car);
      return value !== undefined && allowed.has(value);
    });
  }
  for (const [key, bound, get] of RANGE_FILTERS) {
    const limit = filters[key];
    if (limit === undefined) continue;
    result = result.filter((car) => (bound === "min" ? get(car) >= limit : get(car) <= limit));
  }
  return result;
}
