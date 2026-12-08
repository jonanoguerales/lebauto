import "server-only";
import { cacheLife } from "next/cache";
import { createPublicClient } from "@/core/supabase/public";
import { CAR_DETAIL_COLUMNS, CAR_DETAIL_FEATURES_ORDER, type CarDetailRow } from "./car-detail.api-model";

// Una sola petición: el coche con sus imágenes y sus características embebidas. Las imágenes salen en el orden
// en que se subieron (created_at) y el equipamiento agrupado por tipo: `features.position` (migración 0005, AC-9)
// con el nombre como desempate. generateStaticParams y cacheTag, en la Fase 4.

/**
 * Coche por slug con sus imágenes y características. Datos públicos (sin cookies) cacheados 1 minuto, como el
 * antiguo `revalidate = 60`. La página y su metadata comparten esta función, así que solo se consulta una vez.
 */
export async function getCarBySlug(slug: string): Promise<CarDetailRow | null> {
  "use cache";
  cacheLife("minutes");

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
      return null;
    }
    return data;
  } catch (error) {
    console.error("Error in getCarBySlug:", error);
    return null;
  }
}
