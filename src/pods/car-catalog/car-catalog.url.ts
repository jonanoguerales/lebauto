import type { Route } from "next";
import { CATALOG_PATH } from "@/common/helpers/catalog-search";
import type { ArrayFilterKey, FiltersData } from "./car-catalog.vm";
import { DEFAULT_SORT, parseSort, type CatalogSort } from "./car-catalog.sort";

// La URL es la única fuente de verdad de los filtros y del orden del catálogo (AC-4, AC-5): aquí se pasa de la
// URL a `FiltersData` y vuelta, con las mismas claves, el mismo orden y comas para varios valores.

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

/**
 * URL del catálogo con los filtros activos (listas separadas por comas), el orden si no es el de por defecto y
 * la página si no es la primera (AC-6).
 */
export function buildCatalogHref(filters: FiltersData, sort: CatalogSort = DEFAULT_SORT, page = 1): Route {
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
  if (page > 1) params.set("page", page.toString());
  return params.toString() ? `${CATALOG_PATH}?${params.toString()}` : CATALOG_PATH;
}

export interface CatalogUrlState {
  filters: FiltersData;
  sort: CatalogSort;
  page: number;
}

/** `?page=`: entero desde 1; cualquier otro valor (o ausente) es la primera página. */
function parsePage(value: string | null): number {
  const page = Number(value);
  return Number.isSafeInteger(page) && page >= 1 ? page : 1;
}

/** `searchParams` de una página del servidor → `URLSearchParams`; si un parámetro se repite, cuenta el primero. */
export function toUrlSearchParams(record: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(record)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined) params.set(key, first);
  }
  return params;
}

/**
 * Filtros, orden y página a partir de la query de la URL. Las listas se separan por comas (sin vacíos ni repetidos) y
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
  return { filters, sort: parseSort(params.get("sort")), page: parsePage(params.get("page")) };
}
