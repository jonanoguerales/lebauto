import type { CatalogCar, FilterKey, FiltersData } from "./car-catalog.vm";

// Lógica pura de los filtros del catálogo: opciones disponibles, etiquetas de «Tu búsqueda» y qué quitar del
// store al eliminar una etiqueta. Sacada tal cual de CarFilters (T-07b); el comportamiento no cambia.

export interface ActiveFilter {
  type: string;
  value: string;
}

export interface FilterRemoval {
  key: FilterKey;
  value?: string;
}

/** Filtros con estado local en su componente (campos de texto o selects) que hay que reiniciar a mano. */
export const DRAFT_FILTERS = ["price", "year", "km", "doors", "seats"] as const;
export type DraftFilterName = (typeof DRAFT_FILTERS)[number];

/** Contadores de reinicio del estado local de cada filtro (`brand` = buscador y marcas desplegadas). */
export type FilterResets = Record<DraftFilterName | "brand", number>;

export const INITIAL_FILTER_RESETS: FilterResets = { brand: 0, price: 0, year: 0, km: 0, doors: 0, seats: 0 };

export function isDraftFilter(type: string): type is DraftFilterName {
  return (DRAFT_FILTERS as readonly string[]).includes(type);
}

/** Marcas (en orden de aparición) y modelos de cada marca, sin repetir. */
export function getBrandModels(cars: CatalogCar[]) {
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

export function getUniqueColors(cars: CatalogCar[]) {
  return Array.from(new Set(cars.map((car) => car.color)));
}

export function getUniqueLocations(cars: CatalogCar[]) {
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
  pushEach(active, "color", filters.color);
  pushEach(active, "fuel", filters.fuel);
  pushEach(active, "location", filters.location);
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    active.push({ type: "price", value: `Precio: ${filters.minPrice || 0}€ - ${filters.maxPrice || 1000000}€` });
  }
  if (filters.minYear !== undefined || filters.maxYear !== undefined) {
    active.push({ type: "year", value: `Año: ${filters.minYear || 1990} - ${filters.maxYear || currentYear}` });
  }
  if (filters.minKm !== undefined || filters.maxKm !== undefined) {
    active.push({ type: "km", value: `Km: ${filters.minKm || 0} - ${filters.maxKm || 500000}` });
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
      value: `Capacidad: ${filters.minEngineDisplacement || 0} - ${filters.maxEngineDisplacement || 10000}`,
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

const LIST_TYPES = new Set(["color", "fuel", "location", "bodyType", "transmission", "drivetrain", "environmentalTag"]);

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
