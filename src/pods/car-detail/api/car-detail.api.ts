import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { CACHE_TAGS } from "@/core/cache/tags";
import { createPublicClient } from "@/core/supabase/public";
import { CAR_DETAIL_COLUMNS, CAR_DETAIL_FEATURES_ORDER, type CarDetailRow } from "./car-detail.api-model";

// Una sola petición: el coche con sus imágenes y sus características embebidas. Las imágenes salen en el orden
// en que se subieron (created_at) y el equipamiento agrupado por tipo: `features.position` (migración 0005, AC-9)
// con el nombre como desempate. generateStaticParams, en la Fase 4.

/**
 * Coche por slug con sus imágenes y características. Datos públicos (sin cookies) cacheados `hours` (plan, Fase 4):
 * la frescura la dan `updateTag(cars)` y `updateTag(features)`, y la hora solo acota los cambios hechos fuera del
 * dashboard. Un slug que no existe o un fallo de Supabase se cachean solo `minutes`. La página y su metadata
 * comparten esta función, así que solo se consulta una vez.
 */
export async function getCarBySlug(slug: string): Promise<CarDetailRow | null> {
  "use cache";
  // Muestra los nombres del equipamiento: el CRUD de características del dashboard la invalida (T-15a).
  cacheTag(CACHE_TAGS.features);
  cacheTag(CACHE_TAGS.cars); // La invalida el CRUD de vehículos del dashboard (T-15c).

  try {
    const supabase = createPublicClient();
    let query = supabase
      .from("cars")
      .select(`${CAR_DETAIL_COLUMNS.join(", ")}, car_images(image_url), features(name)`)
      .eq("slug", slug)
      .order("created_at", { referencedTable: "car_images" });
    // Cada order() añade una columna a `features.order` (position.asc,name.asc), no la sustituye.
    for (const column of CAR_DETAIL_FEATURES_ORDER) query = query.order(column, { referencedTable: "features" });
    const { data, error } = await query
      .single()
      .overrideTypes<CarDetailRow, { merge: false }>();

    if (error) {
      console.error("Error fetching car details by slug:", error);
      cacheLife("minutes");
      return null;
    }
    cacheLife("hours");
    return data;
  } catch (error) {
    console.error("Error in getCarBySlug:", error);
    cacheLife("minutes");
    return null;
  }
}
