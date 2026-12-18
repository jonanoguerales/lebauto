import type { CatalogSort } from "./car-catalog.sort";
import type { ArrayFilterKey, FiltersData, NumberFilterKey } from "./car-catalog.vm";

// Traduce filtros, orden y página de la URL a la consulta de Supabase (PostgREST), sin tocar la red: `api/` solo
// aplica el plan. Misma semántica que el antiguo filtrado en el cliente: O dentro de un filtro, Y entre filtros,
// límites incluidos y marca O modelo. Potencia y cilindrada sin dato cuentan como 0.

/** Coches por página del catálogo (AC-6). */
export const CATALOG_PAGE_SIZE = 12;

export interface CatalogQueryFilter {
  column: string;
  operator: "in" | "gte" | "lte";
  value: string | number;
}

export interface CatalogQueryOrder {
  column: string;
  ascending: boolean;
}

export interface CatalogQueryPlan {
  /** Cada uno es un `.filter(column, operator, value)`; todos se combinan con Y. */
  filters: CatalogQueryFilter[];
  /** Cada uno es un `.or(expresión)`; se combinan con Y entre sí y con `filters`. */
  or: string[];
  order: CatalogQueryOrder[];
  range: [from: number, to: number];
}

const LIST_COLUMNS: [Exclude<ArrayFilterKey, "brand" | "model">, string][] = [
  ["bodyType", "body_type"],
  ["fuel", "fuel"],
  ["location", "location"],
  ["color", "color"],
  ["transmission", "transmission"],
  ["environmentalTag", "environmental_tag"],
  ["drivetrain", "drivetrain"],
  ["condition", "condition"],
];

const RANGE_COLUMNS: [NumberFilterKey, "gte" | "lte", string][] = [
  ["minPrice", "gte", "price"],
  ["maxPrice", "lte", "price"],
  ["minYear", "gte", "year"],
  ["maxYear", "lte", "year"],
  ["minKm", "gte", "mileage"],
  ["maxKm", "lte", "mileage"],
  ["doorFrom", "gte", "doors"],
  ["doorTo", "lte", "doors"],
  ["seatFrom", "gte", "seats"],
  ["seatTo", "lte", "seats"],
  ["minPower", "gte", "power"],
  ["maxPower", "lte", "power"],
  ["minEngineDisplacement", "gte", "engine_displacement"],
  ["maxEngineDisplacement", "lte", "engine_displacement"],
];

// Mayor valor que admite cada columna (0001_schema.sql): smallint, integer y numeric(12, 2). Un límite fuera de
// ese rango, o con decimales en una columna entera, haría fallar la consulta entera en Postgres.
const SMALLINT = { max: 32767, integer: true };
const INTEGER = { max: 2147483647, integer: true };
const COLUMN_RANGE: Record<string, { max: number; integer: boolean }> = {
  price: { max: 1e10, integer: false },
  year: SMALLINT,
  doors: SMALLINT,
  seats: SMALLINT,
  mileage: INTEGER,
  power: INTEGER,
  engine_displacement: INTEGER,
};

/**
 * Límite equivalente que la columna admite: en las enteras, `gte` sube al entero siguiente y `lte` baja al
 * anterior (mismo resultado que comparar con el decimal). Fuera del rango del tipo, «all» (no filtra) o «none»
 * (ninguna fila cumple), igual que comparar en JavaScript.
 */
export function normalizeBound(column: string, operator: "gte" | "lte", limit: number): number | "all" | "none" {
  const { max, integer } = COLUMN_RANGE[column];
  const value = integer ? (operator === "gte" ? Math.ceil(limit) : Math.floor(limit)) : limit;
  if (value > max) return operator === "gte" ? "none" : "all";
  if (value < -max) return operator === "gte" ? "all" : "none";
  return value;
}

/** Columnas que pueden venir a `null` y en las que `null` cuenta como 0. */
const NULL_AS_ZERO = new Set(["power", "engine_displacement"]);

// «Más recientes» (decisión del humano, AC-6) es también el desempate de los demás órdenes.
const RECENT: CatalogQueryOrder[] = [
  { column: "created_at", ascending: false },
  { column: "id", ascending: false },
];

const SORT_ORDER: Record<CatalogSort, CatalogQueryOrder[]> = {
  recent: [],
  "price-asc": [{ column: "price", ascending: true }],
  "price-desc": [{ column: "price", ascending: false }],
  "km-asc": [{ column: "mileage", ascending: true }],
};

/** Lista `("a","b")` de PostgREST: cada valor entre comillas, con `"` y `\` escapados (URL grammar de PostgREST). */
export function quotePostgrestList(values: string[]): string {
  return `(${values.map((value) => `"${value.replace(/["\\]/g, (char) => `\\${char}`)}"`).join(",")})`;
}

/**
 * Mismos filtros escritos de otra forma → mismo objeto, para que compartan entrada en la caché del listado (la clave
 * es la serialización de los argumentos, que respeta el orden): claves en orden alfabético, sin listas vacías ni
 * `undefined`, y cada lista ordenada y sin repetidos (un `in` no depende del orden). `fuel=A,B` y `fuel=B,A` son la
 * misma consulta.
 */
export function canonicalCatalogFilters(filters: FiltersData): FiltersData {
  const canonical: FiltersData = {};
  for (const key of Object.keys(filters).sort() as (keyof FiltersData)[]) {
    const value = filters[key];
    if (Array.isArray(value)) {
      if (value.length > 0) Object.assign(canonical, { [key]: [...new Set(value)].sort() });
    } else if (value !== undefined) {
      Object.assign(canonical, { [key]: value });
    }
  }
  return canonical;
}

export function buildCatalogQueryPlan(
  filters: FiltersData,
  sort: CatalogSort,
  page: number,
  pageSize = CATALOG_PAGE_SIZE,
): CatalogQueryPlan {
  const plan: CatalogQueryPlan = {
    filters: [],
    or: [],
    order: [...SORT_ORDER[sort], ...RECENT],
    range: [(page - 1) * pageSize, page * pageSize - 1],
  };

  const brandOrModel = (["brand", "model"] as const)
    .filter((key) => filters[key]?.length)
    .map((key) => `${key}.in.${quotePostgrestList(filters[key]!)}`);
  if (brandOrModel.length > 0) plan.or.push(brandOrModel.join(","));

  for (const [key, column] of LIST_COLUMNS) {
    const values = filters[key];
    if (values?.length) plan.filters.push({ column, operator: "in", value: quotePostgrestList(values) });
  }

  for (const [key, operator, column] of RANGE_COLUMNS) {
    const raw = filters[key];
    if (raw === undefined) continue;
    const limit = normalizeBound(column, operator, raw);
    if (limit === "all") continue;
    // `in.()` no casa con ninguna fila (tampoco con nulos): el límite queda fuera de lo que admite la columna.
    if (limit === "none") plan.filters.push({ column, operator: "in", value: "()" });
    else if (NULL_AS_ZERO.has(column) && (operator === "gte" ? 0 >= limit : 0 <= limit))
      plan.or.push(`${column}.${operator}.${limit},${column}.is.null`);
    else plan.filters.push({ column, operator, value: limit });
  }
  return plan;
}
