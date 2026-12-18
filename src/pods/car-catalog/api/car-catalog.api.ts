import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import { buildCatalogQueryPlan, canonicalCatalogFilters, type CatalogQueryPlan } from "../car-catalog.query";
import type { CatalogSort } from "../car-catalog.sort";
import type { FiltersData } from "../car-catalog.vm";
import {
  CATALOG_CAR_COLUMNS,
  CATALOG_FACET_COLUMNS,
  type CatalogCarRow,
  type CatalogFacetRow,
  type CatalogPageRows,
} from "./car-catalog.api-model";

// Filtrado, orden y paginación en Supabase (AC-4 a AC-6, AC-34) en una sola petición: los coches de la página con
// sus imágenes embebidas (en el orden en que se subieron) y el total. `count: "exact"` porque el contador del
// listado (AC-3) tiene que ser exacto y la tabla es pequeña; `estimated` usa las estadísticas del planificador,
// que con filtros puede desviarse.

type PublicClient = ReturnType<typeof createPublicClient>;

function selectCars(supabase: PublicClient, plan: CatalogQueryPlan, columns: string, head = false) {
  let query = supabase.from("cars").select(columns, { count: "exact", head });
  for (const { column, operator, value } of plan.filters) query = query.filter(column, operator, value);
  for (const expression of plan.or) query = query.or(expression);
  return query;
}

/**
 * Coches de la página pedida y total de resultados con esos filtros. Si Supabase falla, página vacía. Los filtros se
 * pasan a su forma canónica antes de llegar a la caché, para que la misma búsqueda escrita de dos formas comparta
 * entrada.
 */
export async function getCatalogPage(filters: FiltersData, sort: CatalogSort, page: number): Promise<CatalogPageRows> {
  return getCachedCatalogPage(canonicalCatalogFilters(filters), sort, page);
}

// Datos públicos (cliente anónimo, sin cookies: dentro de `'use cache'` no se puede llamar a `cookies()`) cacheados
// por filtros, orden y página: esos argumentos serializados forman la clave (docs de Next 16: directives/use-cache,
// «Cache keys»). La frescura la da la etiqueta `cars`, que invalida el CRUD de vehículos del dashboard (AC-27);
// `hours` solo acota los cambios hechos fuera de él y un fallo se cachea `minutes`, igual que las facetas.
async function getCachedCatalogPage(filters: FiltersData, sort: CatalogSort, page: number): Promise<CatalogPageRows> {
  "use cache";
  cacheTag(CACHE_TAGS.cars);

  try {
    const supabase = createPublicClient();
    const plan = buildCatalogQueryPlan(filters, sort, page);
    let query = selectCars(supabase, plan, `${CATALOG_CAR_COLUMNS.join(", ")}, car_images(image_url)`);
    for (const { column, ascending } of plan.order) query = query.order(column, { ascending });
    const { data, count, error } = await query
      .order("created_at", { referencedTable: "car_images" })
      .range(...plan.range)
      .overrideTypes<CatalogCarRow[], { merge: false }>();

    // Página más allá del final (PGRST103, 416): no hay filas, pero el contador sigue mostrando el total.
    if (error?.code === "PGRST103") {
      const { count: total, error: countError } = await selectCars(supabase, plan, "id", true);
      if (countError) {
        console.error("Error counting catalog cars:", countError);
        cacheLife("minutes");
      } else cacheLife("hours");
      return { rows: [], total: total ?? 0 };
    }
    if (error) {
      console.error("Error fetching catalog page:", error);
      cacheLife("minutes");
      return { rows: [], total: 0 };
    }
    cacheLife("hours");
    return { rows: data, total: count ?? data.length };
  } catch (error) {
    console.error("Error in getCatalogPage:", error);
    cacheLife("minutes");
    return { rows: [], total: 0 };
  }
}

/**
 * Valores de marca y modelo, color, estado y ubicación de todo el stock, para las opciones de los filtros. No
 * dependen de los filtros activos: datos públicos (cliente anónimo, sin cookies) invalidados por el CRUD de vehículos
 * del dashboard (etiqueta `cars`, T-15c). `hours` solo acota los cambios hechos fuera del dashboard; un fallo se
 * cachea solo `minutes` para no dejar los filtros sin opciones una hora.
 */
export async function getCatalogFacets(): Promise<CatalogFacetRow[]> {
  "use cache";
  cacheTag(CACHE_TAGS.cars);

  try {
    const { data, error } = await createPublicClient()
      .from("cars")
      .select(CATALOG_FACET_COLUMNS.join(", "))
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .overrideTypes<CatalogFacetRow[], { merge: false }>();
    if (error) {
      console.error("Error fetching catalog facets:", error);
      cacheLife("minutes");
      return [];
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error("Error in getCatalogFacets:", error);
    cacheLife("minutes");
    return [];
  }
}
