import { formatEuros, formatPrice } from "@/common/helpers/format-price";
import type { ArrayFilterKey, CatalogFacetSource, FilterKey, FiltersData } from "./car-catalog.vm";

// Lógica pura de los filtros del catálogo: opciones disponibles, etiquetas de «Tu búsqueda», qué quitar al
// eliminar una etiqueta y cómo cambia `FiltersData` al poner o quitar un filtro (antes, el store).

/**
 * Precio por defecto de los campos del filtro (lo que se ve y lo que se aplica al vaciarlos). El máximo cubre todo
 * el stock: hay coches por encima de 100.000 € (un 911 a 224.900 €), así que con 100.000 se quedaban fuera.
 */
export const PRICE_RANGE_DEFAULT = { min: 0, max: 1_000_000 } as const;

export interface ActiveFilter {
  type: string;
  value: string;
}

export interface FilterRemoval {
  key: FilterKey;
  value?: string;
}

/** Marcas (en orden de aparición) y modelos de cada marca, sin repetir. */
export function getBrandModels(cars: CatalogFacetSource[]) {
  const brands = Array.from(new Set(cars.map((car) => car.brand)));
  const modelsByBrand: Record<string, string[]> = {};
  brands.forEach((brand) => {
    modelsByBrand[brand] = Array.from(
      new Set(cars.filter((car) => car.brand === brand).map((car) => car.model)),
    );
  });
  return { brands, modelsByBrand };
}

/** Marcas cuyo nombre o alguno de sus modelos contiene el texto buscado (sin distinguir mayúsculas). */
export function filterBrandsBySearch(
  brands: string[],
  modelsByBrand: Record<string, string[]>,
  searchTerm: string,
) {
  const lowerSearch = searchTerm.toLowerCase();
  return brands.filter((brand) => {
    const brandMatches = brand.toLowerCase().includes(lowerSearch);
    const modelMatches = modelsByBrand[brand].some((model) => model.toLowerCase().includes(lowerSearch));
    return searchTerm === "" || brandMatches || modelMatches;
  });
}

/** «Todos los modelos» está marcado en cada marca seleccionada que no tiene ningún modelo concreto elegido. */
export function getAllModelsState(filters: FiltersData, modelsByBrand: Record<string, string[]>) {
  const state: Record<string, boolean> = {};
  filters.brand?.forEach((brand) => {
    const modelsForBrand = modelsByBrand[brand] || [];
    state[brand] = !filters.model?.some((m) => modelsForBrand.includes(m));
  });
  return state;
}

export function getUniqueColors(cars: CatalogFacetSource[]) {
  return Array.from(new Set(cars.map((car) => car.color)));
}

// Estados que se ofrecen en el filtro (AC-34), de más nuevo a más usado. «Reservado» y «Vendido» no describen el
// coche sino su disponibilidad: no se ofrecen como opción (un enlace con ellos sigue filtrando y se puede quitar).
const CONDITION_ORDER = ["KM0", "Seminuevo", "Ocasión"];
const UNAVAILABLE_CONDITIONS = new Set(["Reservado", "Vendido"]);

/** Estados con coches disponibles: primero los conocidos en orden fijo y después los nuevos según aparecen. */
export function getUniqueConditions(cars: CatalogFacetSource[]) {
  const present = new Set(cars.map((car) => car.condition).filter((c) => c && !UNAVAILABLE_CONDITIONS.has(c)));
  return [...CONDITION_ORDER.filter((c) => present.has(c)), ...[...present].filter((c) => !CONDITION_ORDER.includes(c))];
}

export function getUniqueLocations(cars: CatalogFacetSource[]) {
  return Array.from(new Set(cars.filter((car) => car.location).map((car) => car.location!)));
}

function pushEach(active: ActiveFilter[], type: string, values: string[] | undefined) {
  values?.forEach((value) => active.push({ type, value }));
}

/** Etiquetas de «Tu búsqueda», en el orden en que se pintan. */
export function getActiveFilters(
  filters: FiltersData,
  modelsByBrand: Record<string, string[]>,
  currentYear: number,
): ActiveFilter[] {
  const active: ActiveFilter[] = [];
  pushEach(active, "model", filters.model);
  filters.brand?.forEach((brand) => {
    const modelsForBrand = modelsByBrand[brand] || [];
    const modelsSelected = filters.model?.filter((m) => modelsForBrand.includes(m)) || [];
    if (modelsSelected.length === 0) active.push({ type: "brand", value: brand });
  });
  pushEach(active, "condition", filters.condition);
  pushEach(active, "color", filters.color);
  pushEach(active, "fuel", filters.fuel);
  pushEach(active, "location", filters.location);
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    active.push({ type: "price", value: `Precio: ${formatEuros(filters.minPrice || PRICE_RANGE_DEFAULT.min)} - ${formatEuros(filters.maxPrice || PRICE_RANGE_DEFAULT.max)}` });
  }
  if (filters.minYear !== undefined || filters.maxYear !== undefined) {
    active.push({ type: "year", value: `Año: ${filters.minYear || 1990} - ${filters.maxYear || currentYear}` });
  }
  if (filters.minKm !== undefined || filters.maxKm !== undefined) {
    active.push({ type: "km", value: `Km: ${formatPrice(filters.minKm || 0)} - ${formatPrice(filters.maxKm || 500000)}` });
  }
  pushEach(active, "bodyType", filters.bodyType);
  if (filters.doorFrom !== undefined || filters.doorTo !== undefined) {
    active.push({ type: "doors", value: `Puertas: ${filters.doorFrom ?? 2} - ${filters.doorTo ?? 5}` });
  }
  if (filters.seatFrom !== undefined || filters.seatTo !== undefined) {
    active.push({ type: "seats", value: `Plazas: ${filters.seatFrom ?? 2} - ${filters.seatTo ?? 5}` });
  }
  pushEach(active, "transmission", filters.transmission);
  pushEach(active, "environmentalTag", filters.environmentalTag);
  pushEach(active, "drivetrain", filters.drivetrain);
  if (filters.minPower !== undefined || filters.maxPower !== undefined) {
    active.push({ type: "power", value: `Potencia: ${filters.minPower || 0} - ${filters.maxPower || 1000}` });
  }
  if (filters.minEngineDisplacement !== undefined || filters.maxEngineDisplacement !== undefined) {
    active.push({
      type: "engineDisplacement",
      value: `Capacidad: ${formatPrice(filters.minEngineDisplacement || 0)} - ${formatPrice(filters.maxEngineDisplacement || 10000)}`,
    });
  }
  return active;
}

const RANGE_KEYS: Record<string, [FilterKey, FilterKey]> = {
  price: ["minPrice", "maxPrice"],
  year: ["minYear", "maxYear"],
  km: ["minKm", "maxKm"],
  doors: ["doorFrom", "doorTo"],
  seats: ["seatFrom", "seatTo"],
  power: ["minPower", "maxPower"],
  engineDisplacement: ["minEngineDisplacement", "maxEngineDisplacement"],
};

const LIST_TYPES = new Set(["color", "fuel", "location", "bodyType", "transmission", "drivetrain", "environmentalTag", "condition"]);

/**
 * Llamadas a `removeFilter`, en orden, al quitar una etiqueta de «Tu búsqueda». Se calculan sobre los filtros
 * de antes de quitarla, igual que hacía CarFilters con el estado del render.
 */
export function getFilterRemovals(
  type: string,
  value: string,
  filters: FiltersData,
  brands: string[],
  modelsByBrand: Record<string, string[]>,
): FilterRemoval[] {
  if (type === "brand") {
    const models = (modelsByBrand[value] || []).filter((model) => filters.model?.includes(model));
    return [{ key: "brand", value }, ...models.map((model) => ({ key: "model" as const, value: model }))];
  }
  if (type === "model") {
    const removals: FilterRemoval[] = [{ key: "model", value }];
    const brand = brands.find((b) => modelsByBrand[b]?.includes(value));
    if (brand) {
      const remaining = filters.model?.filter((m) => modelsByBrand[brand].includes(m)) || [];
      if (remaining.length === 0 && filters.brand?.includes(brand)) removals.push({ key: "brand", value: brand });
    }
    return removals;
  }
  if (LIST_TYPES.has(type)) return [{ key: type as FilterKey, value }];
  const range = RANGE_KEYS[type];
  return range ? range.map((key) => ({ key })) : [];
}

const ARRAY_KEYS = new Set<FilterKey>([
  "brand",
  "model",
  "fuel",
  "location",
  "color",
  "bodyType",
  "transmission",
  "environmentalTag",
  "drivetrain",
  "condition",
] satisfies ArrayFilterKey[]);

/** Añade un valor a una lista (sin repetir) o fija un número, sin mutar `filters`. */
export function withFilter(filters: FiltersData, key: FilterKey, value: string | number): FiltersData {
  if (!ARRAY_KEYS.has(key)) return { ...filters, [key]: Number(value) };
  const list = (filters[key] as string[] | undefined) ?? [];
  return list.includes(String(value)) ? filters : { ...filters, [key]: [...list, String(value)] };
}

/** Quita un valor de una lista (y la clave si queda vacía) o la clave entera si no se indica valor. */
export function withoutFilter(filters: FiltersData, key: FilterKey, value?: string): FiltersData {
  const { [key]: current, ...rest } = filters;
  if (!ARRAY_KEYS.has(key) || value === undefined) return rest;
  const list = (current as string[] | undefined)?.filter((v) => v !== value) ?? [];
  return list.length > 0 ? { ...rest, [key]: list } : rest;
}

/** Número de la insignia del botón de filtros: cada valor de una lista cuenta uno, y cada número también. */
export function countActiveFilters(filters: FiltersData): number {
  return Object.values(filters).reduce<number>(
    (count, value) => count + (Array.isArray(value) ? value.length : value !== undefined ? 1 : 0),
    0,
  );
}
