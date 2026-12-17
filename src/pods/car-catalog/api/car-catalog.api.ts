import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createClient } from "@/core/supabase/server";
import { createPublicClient } from "@/core/supabase/public";
import { buildCatalogQueryPlan, type CatalogQueryPlan } from "../car-catalog.query";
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

type ServerClient = Awaited<ReturnType<typeof createClient>>;

function selectCars(supabase: ServerClient, plan: CatalogQueryPlan, columns: string, head = false) {
  let query = supabase.from("cars").select(columns, { count: "exact", head });
  for (const { column, operator, value } of plan.filters) query = query.filter(column, operator, value);
  for (const expression of plan.or) query = query.or(expression);
  return query;
}

/** Coches de la página pedida y total de resultados con esos filtros. Si Supabase falla, página vacía. */
export async function getCatalogPage(filters: FiltersData, sort: CatalogSort, page: number): Promise<CatalogPageRows> {
  try {
    const supabase = await createClient();
    const plan = buildCatalogQueryPlan(filters, sort, page);
    let query = selectCars(supabase, plan, `${CATALOG_CAR_COLUMNS.join(", ")}, car_images(image_url)`);
    for (const { column, ascending } of plan.order) query = query.order(column, { ascending });
    const { data, count, error } = await query
      .order("created_at", { referencedTable: "car_images" })
      .range(...plan.range)
      .overrideTypes<CatalogCarRow[], { merge: false }>();

    // Página más allá del final (PGRST103, 416): no hay filas, pero el contador sigue mostrando el total.
    if (error?.code === "PGRST103") {
      const { count: total } = await selectCars(supabase, plan, "id", true);
      return { rows: [], total: total ?? 0 };
    }
    if (error) {
      console.error("Error fetching catalog page:", error);
      return { rows: [], total: 0 };
    }
    return { rows: data, total: count ?? data.length };
  } catch (error) {
    console.error("Error in getCatalogPage:", error);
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
