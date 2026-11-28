import type { Route } from "next";
import type { CatalogUrlFilters, FilterKey, FiltersData } from "./car-catalog.vm";

// Paso entre los filtros del store y la URL del catálogo (ida y vuelta). Sacado de CarFilters y CatalogClient
// en T-07b sin cambiar el comportamiento; T-07c hará de la URL la única fuente de verdad.

const CATALOG_PATH = "/coches-segunda-mano";

// Orden de los parámetros en la URL y nombre de cada uno (la etiqueta medioambiental usa snake_case).
const URL_PARAMS: [keyof FiltersData, string][] = [
  ["brand", "brand"],
  ["model", "model"],
  ["bodyType", "bodyType"],
  ["minPrice", "minPrice"],
  ["maxPrice", "maxPrice"],
  ["minYear", "minYear"],
  ["maxYear", "maxYear"],
  ["minKm", "minKm"],
  ["maxKm", "maxKm"],
  ["doorFrom", "doorFrom"],
  ["doorTo", "doorTo"],
  ["seatFrom", "seatFrom"],
  ["seatTo", "seatTo"],
  ["fuel", "fuel"],
  ["location", "location"],
  ["color", "color"],
  ["minPower", "minPower"],
  ["maxPower", "maxPower"],
  ["minEngineDisplacement", "minEngineDisplacement"],
  ["maxEngineDisplacement", "maxEngineDisplacement"],
  ["transmission", "transmission"],
  ["environmentalTag", "environmental_tag"],
  ["drivetrain", "drivetrain"],
];

/** URL del catálogo con los filtros activos: listas separadas por comas y números como texto. */
export function buildCatalogHref(filters: FiltersData): Route {
  const params = new URLSearchParams();
  for (const [key, param] of URL_PARAMS) {
    const value = filters[key];
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(param, value.join(","));
    } else if (value !== undefined) {
      params.set(param, value.toString());
    }
  }
  return params.toString() ? `${CATALOG_PATH}?${params.toString()}` : CATALOG_PATH;
}

const LIST_KEYS = ["brand", "model", "fuel", "color", "location"] as const;
const RANGE_KEYS = ["maxKm", "minKm", "maxPrice", "minPrice", "maxYear", "minYear"] as const;
const COUNT_KEYS = ["doorFrom", "doorTo", "seatFrom", "seatTo"] as const;

function splitList(value: string | undefined) {
  return (value?.toString() || "").split(",").filter(Boolean);
}

/**
 * Llamadas a `setFilter`, en orden, para cargar en el store los filtros que llegan en la URL. Los rangos se
 * pasan tal cual llegan (texto) y solo se aplica lo que no está vacío ni es 0, como hasta ahora.
 */
export function getInitialFilterEntries(urlFilters: CatalogUrlFilters): [FilterKey, string | number][] {
  const entries: [FilterKey, string | number][] = [];
  for (const key of LIST_KEYS) {
    if (urlFilters[key]) splitList(urlFilters[key]).forEach((value) => entries.push([key, value]));
  }
  for (const key of RANGE_KEYS) {
    const value = urlFilters[key];
    if (value) entries.push([key, value]);
  }
  if (urlFilters.bodyType) splitList(urlFilters.bodyType).forEach((value) => entries.push(["bodyType", value]));
  for (const key of COUNT_KEYS) {
    const value = urlFilters[key];
    if (value) entries.push([key, value]);
  }
  return entries;
}
