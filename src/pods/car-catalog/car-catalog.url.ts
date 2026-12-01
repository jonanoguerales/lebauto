import type { Route } from "next";
import type { ArrayFilterKey, FiltersData } from "./car-catalog.vm";
import { DEFAULT_SORT, parseSort, type CatalogSort } from "./car-catalog.sort";

// La URL es la única fuente de verdad de los filtros y del orden del catálogo (AC-4, AC-5): aquí se pasa de la
// URL a `FiltersData` y vuelta, con las mismas claves, el mismo orden y comas para varios valores.

const CATALOG_PATH = "/coches-segunda-mano";

// Orden de los parámetros en la URL y nombre de cada uno (la etiqueta medioambiental usa snake_case). Los nuevos
// van al final (`condition`, AC-34) para que los enlaces que ya existen no cambien.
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
  ["condition", "condition"],
];

const LIST_KEYS = new Set<keyof FiltersData>([
  "brand",
  "model",
  "bodyType",
  "fuel",
  "location",
  "color",
  "transmission",
  "environmentalTag",
  "drivetrain",
  "condition",
] satisfies ArrayFilterKey[]);

/** URL del catálogo con los filtros activos (listas separadas por comas) y el orden si no es el de por defecto. */
export function buildCatalogHref(filters: FiltersData, sort: CatalogSort = DEFAULT_SORT): Route {
  const params = new URLSearchParams();
  for (const [key, param] of URL_PARAMS) {
    const value = filters[key];
    if (Array.isArray(value)) {
      if (value.length > 0) params.set(param, value.join(","));
    } else if (value !== undefined) {
      params.set(param, value.toString());
    }
  }
  if (sort !== DEFAULT_SORT) params.set("sort", sort);
  return params.toString() ? `${CATALOG_PATH}?${params.toString()}` : CATALOG_PATH;
}

export interface CatalogUrlState {
  filters: FiltersData;
  sort: CatalogSort;
}

/**
 * Filtros y orden a partir de la query de la URL. Las listas se separan por comas (sin vacíos ni repetidos) y
 * los números que no lo son se ignoran; si un parámetro se repite, cuenta el primero.
 */
export function parseCatalogUrl(params: Pick<URLSearchParams, "get">): CatalogUrlState {
  const filters: FiltersData = {};
  for (const [key, param] of URL_PARAMS) {
    const raw = params.get(param);
    if (!raw) continue;
    if (LIST_KEYS.has(key)) {
      const values = [...new Set(raw.split(",").filter(Boolean))];
      if (values.length > 0) Object.assign(filters, { [key]: values });
    } else if (Number.isFinite(Number(raw))) {
      Object.assign(filters, { [key]: Number(raw) });
    }
  }
  return { filters, sort: parseSort(params.get("sort")) };
}
